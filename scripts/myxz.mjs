import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { parseArgs } from 'node:util';
import { resolveVK, saveVK, vkConfigPath, vkManagementUrl } from '../vk.js';
import { startBrowserVKSetup } from './vk-browser.mjs';
import { cancelVKAuthorization, completeVKAuthorization, ensureTranslationVK, startVKAuthorization } from './vk-authorization.mjs';

function printResult(result) {
    process.exitCode = result.success ? 0 : 1;
    console.log(JSON.stringify(result));
}

async function checkVK() {
    const credential = await resolveVK();
    if (credential.vk) {
        return { success: true, status: 'ready', source: credential.source, configPath: vkConfigPath };
    }
    return { success: false, ...credential, configPath: vkConfigPath, vkSignupUrl: vkManagementUrl };
}

async function setupVKInBrowser() {
    if (process.env.MYXZ_IMAGE_TRANSLATOR_VK?.trim()) {
        return {
            success: false,
            status: 'vk_managed_by_environment',
            message: '当前运行环境通过 MYXZ_IMAGE_TRANSLATOR_VK 提供 VK。要更换，请在宿主的私密设置中更新该变量。'
        };
    }

    try {
        return await startBrowserVKSetup();
    } catch {
        return { success: false, status: 'vk_setup_unavailable', message: '当前运行环境无法启动本机 VK 配置页。' };
    }
}

function readHiddenVK() {
    const hiddenOutput = new Writable({
        write(_chunk, _encoding, done) { done(); }
    });
    const reader = createInterface({ input: process.stdin, output: hiddenOutput, terminal: true });
    return new Promise((resolve) => {
        reader.once('close', () => resolve(''));
        reader.once('SIGINT', () => reader.close());
        reader.question('', (value) => {
            resolve(value.trim());
            reader.close();
        });
        process.stdout.write('请粘贴妙言小智 VK 并按回车（输入不显示）：');
    });
}

async function setupVK() {
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
        return { success: false, status: 'interactive_terminal_required', message: '请在自己的系统终端运行 setup-vk。' };
    }

    const vk = await readHiddenVK();
    process.stdout.write('\n');
    if (!vk) {
        return { success: false, status: 'setup_cancelled', message: '未输入 VK。' };
    }

    try {
        await saveVK(vk);
    } catch {
        return { success: false, status: 'vk_config_unwritable', message: `无法写入 VK 配置文件 ${vkConfigPath}。请检查目录权限。` };
    }
    return {
        success: true,
        status: 'configured',
        configPath: vkConfigPath,
        message: process.env.MYXZ_IMAGE_TRANSLATOR_VK?.trim()
            ? '本地 VK 已保存。当前运行环境仍优先使用 MYXZ_IMAGE_TRANSLATOR_VK。'
            : 'VK 已保存，可以回到 WorkBuddy 重新发起翻译。'
    };
}

async function translate(args) {
    let values;
    try {
        ({ values } = parseArgs({
            args,
            options: {
                input: { type: 'string', multiple: true },
                client: { type: 'string' },
                source: { type: 'string' },
                target: { type: 'string' },
                'protect-main-image': { type: 'boolean' },
                'save-dir': { type: 'string' }
            }
        }));
    } catch {
        return { success: false, status: 'invalid_params', message: '参数无效。请参照 SKILL.md 中的 translate 命令。' };
    }
    if (!values.input?.some((input) => input.trim())) {
        return { success: false, status: 'invalid_params', message: '请用 --input 指定图片、目录或图片 URL。' };
    }

    const credential = await ensureTranslationVK({ clientType: values.client });
    if (!credential.vk) {
        return { success: false, ...credential, configPath: vkConfigPath, vkSignupUrl: vkManagementUrl };
    }

    let run;
    try {
        ({ default: run } = await import('../index.js'));
    } catch (error) {
        if (!['ERR_MODULE_NOT_FOUND', 'MODULE_NOT_FOUND'].includes(error.code)) throw error;
        return { success: false, status: 'missing_dependencies', message: '请在完整的技能目录运行 npm install --no-audit --no-fund，再重试。' };
    }

    return run({
        input: values.input.length === 1 ? values.input[0] : values.input,
        sourceLanguage: values.source,
        targetLanguage: values.target,
        mainImageProtection: values['protect-main-image'],
        saveDir: values['save-dir'],
        config: { vk: credential.vk }
    });
}

const [command, ...commandArgs] = process.argv.slice(2);
try {
    if (command === 'check-vk' && commandArgs.length === 0) {
        printResult(await checkVK());
    } else if (command === 'start-vk-authorization' && commandArgs.length <= 1) {
        printResult(await startVKAuthorization(commandArgs[0]));
    } else if (command === 'complete-vk-authorization' && commandArgs.length === 0) {
        printResult(await completeVKAuthorization());
    } else if (command === 'cancel-vk-authorization' && commandArgs.length === 0) {
        printResult(await cancelVKAuthorization());
    } else if (command === 'setup-vk-browser' && commandArgs.length === 0) {
        printResult(await setupVKInBrowser());
    } else if (command === 'setup-vk' && commandArgs.length === 0) {
        printResult(await setupVK());
    } else if (command === 'translate') {
        printResult(await translate(commandArgs));
    } else {
        printResult({ success: false, status: 'invalid_params', message: '可用命令：check-vk、start-vk-authorization、complete-vk-authorization、cancel-vk-authorization、setup-vk-browser、setup-vk、translate --input <图片路径或 URL>。' });
    }
} catch (error) {
    const message = ['EACCES', 'EPERM'].includes(error.code)
        ? '执行失败。请检查输入和保存目录的访问权限。'
        : '执行失败。请检查 Node.js 环境、技能文件和保存目录。';
    printResult({ success: false, status: 'execution_error', message });
}
