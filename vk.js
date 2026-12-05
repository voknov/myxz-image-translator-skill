import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

export const vkConfigPath = path.join(homedir(), '.pictech', 'myxz-image-translator', 'vk');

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
        message: '未配置妙言小智 VK。请用系统终端运行此技能目录中的 node scripts/myxz.mjs setup-vk，按提示粘贴 VK。'
    };
}

export async function saveVK(vk) {
    await mkdir(path.dirname(vkConfigPath), { recursive: true, mode: 0o700 });
    const temporaryPath = `${vkConfigPath}.${randomUUID()}.tmp`;
    try {
        await writeFile(temporaryPath, `${vk}\n`, { flag: 'wx', mode: 0o600 });
        await rename(temporaryPath, vkConfigPath);
    } finally {
        await rm(temporaryPath, { force: true }).catch(() => {});
    }
}
