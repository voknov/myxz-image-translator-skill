import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

const hostedDataDir = process.env.VOKWA_SKILL_DATA_DIR;
const vkConfigDir = hostedDataDir && path.isAbsolute(hostedDataDir)
    ? hostedDataDir
    : path.join(homedir(), '.pictech', 'myxz-image-translator');
export const vkConfigPath = path.join(vkConfigDir, 'vk');
export const vkManagementUrl = 'https://www.pictech.cc/picts/usercenter?defaultView=skill_mgmt';

export async function resolveVK(params = {}) {
    const candidates = [
        [params.config?.vk, 'config'],
        [params.vk, 'parameter'],
        [process.env.MYXZ_IMAGE_TRANSLATOR_VK, 'environment']
    ];

    for (const [value, source] of candidates) {
        if (typeof value === 'string' && value.trim()) {
            return { vk: value.trim(), source };
        }
    }

    try {
        const vk = (await readFile(vkConfigPath, 'utf8')).trim();
        if (vk) return { vk, source: 'local_file' };
    } catch (error) {
        if (error.code !== 'ENOENT') {
            return {
                status: 'vk_config_unreadable',
                message: `无法读取 VK 配置文件 ${vkConfigPath}。请确认当前运行账户可以读取该文件，再运行 check-vk。`
            };
        }
    }

    return {
        status: 'missing_api_key',
        message: '未配置妙言小智 VK。请让 Agent 打开本机 VK 配置页。'
    };
}

export async function writePrivateFile(filePath, contents) {
    await mkdir(path.dirname(filePath), { recursive: true, mode: 0o700 });
    const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
    try {
        await writeFile(temporaryPath, contents, { flag: 'wx', mode: 0o600 });
        await rename(temporaryPath, filePath);
    } finally {
        await rm(temporaryPath, { force: true }).catch(() => {});
    }
}

export function saveVK(vk) {
    return writePrivateFile(vkConfigPath, `${vk}\n`);
}
