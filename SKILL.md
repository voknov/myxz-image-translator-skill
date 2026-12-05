---
name: myxz-image-translation
description: 用妙言小智（PicTech.cc）翻译本地图片、文件夹里的商品图和图片 URL，支持批量翻译和主图保护。也用于首次配置或检查此技能的 VK。
---

# 妙言小智图片翻译

## 第一次使用与官网授权

以当前加载的 `SKILL.md` 所在目录为技能目录。把命令中的占位符替换成该目录的实际绝对路径，再调用同目录下的 `scripts/myxz.mjs`。如果入口脚本不存在，请用户在 WorkBuddy 里重新导入新版完整技能目录或 ZIP，避免只导入 `SKILL.md`。

用户要求安装、配置或检查 VK 时，运行一次下列命令。该检查只确认当前运行环境能否读到 VK，不联网、不安装依赖。

```shell
node "<技能目录>/scripts/myxz.mjs" check-vk
```

用户已经要求翻译时，直接通过 `translate` 或宿主的 `index.js` 入口执行。已有 VK 会直接使用。缺少时执行器返回 `authorization_required`，从 `authorization.authorizeUrl` 和 `authorization.verificationCode` 提取链接和核对码给用户，提示在官网登录并确认，回到对话说「已授权，继续」。只在用户确认后以相同的图片、语言和输出目录再次调用原入口。查询间隔至少为 `authorization.pollInterval` 秒。Agent 无需让用户重复提供原任务。

宿主注入的 `config.vk`、环境变量 `MYXZ_IMAGE_TRANSLATOR_VK` 和运行环境的本地 VK 均可复用。VOKWA 在 `VOKWA_SKILL_DATA_DIR` 中保存授权状态和 VK；其他桌面宿主沿用当前用户的 `~/.pictech/myxz-image-translator/vk`。`ready` 表示已读到 VK，实际有效性在翻译时由服务端确认。

- `missing_api_key`：用户只要求检查状态时，直接回复尚未配置；用户单独要求主动配置时，由 Agent 执行下面的官网授权命令。
- `vk_config_unreadable`：提示用户检查返回的配置路径和当前运行账户的读取权限。用户修复后再运行 `check-vk`。
- 如果 `node` 不可用，提示在 WorkBuddy 的执行环境安装 Node.js 20+ 后重试。

```shell
node "<技能目录>/scripts/myxz.mjs" start-vk-authorization workbuddy
```

在其他 Agent 执行时可用 `codex`、`openclaw` 或省略平台名。返回 `authorization_pending` 和 `authorizationUrl` 时，把官网链接和 `confirmationCode` 发给用户：“请打开妙言小智官网，登录后核对代码并确认授权，然后回到这里说「已授权，继续」。” 桌面环境会尝试打开默认浏览器。即使 Agent 在云端，用户也可以点击官网链接。

单独发起的授权在用户确认后可用 `node "<技能目录>/scripts/myxz.mjs" complete-vk-authorization` 检查并保存。拒绝、取消或过期后按用户请求再发起。用户报告官网无法确认时，告知真实错误并按需使用手动 VK 备用流程。

用户要求取消正在进行的授权时，调用 `cancel-vk-authorization`。

## 手动 VK 备用流程

如果用户选择手动配置，或官网授权暂时不可用，桌面 Agent 执行 `node "<技能目录>/scripts/myxz.mjs" setup-vk-browser`。返回 `setup_pending` 时，把 `setupUrl` 渲染为「打开妙言小智 VK 配置页」。请用户从页面里的「获取 VK」入口复制 VK，在本机配置页粘贴并保存，然后说「已保存，继续」。再次调用 `check-vk` 后继续原任务。配置页只在这台电脑上有效，十分钟后过期。

远程运行的 Agent 使用宿主提供的私密配置做手动备用。已有 `MYXZ_IMAGE_TRANSLATOR_VK` 的环境在宿主的私密设置中更新该变量。

Agent 不要求用户打开终端或把 VK 发到聊天中，也不把 VK 放到命令参数、日志或报告中。Agent 不运行旧的交互式 `setup-vk`，也不在宿主应用目录、聊天记录或其他项目里寻找密钥。

## 执行翻译

用同一条命令执行整批翻译，避免为每张图重跑配置检查。支持单张本地图片、图片目录或 HTTP(S) 图片 URL。多张图片可重复传 `--input`，也可用逗号分隔的单个输入。默认源语言 `中文`、目标 `英文`。只有用户要求保护商品本体、主图主体或 Logo 时才传 `--protect-main-image`。用户指定输出目录时传 `--save-dir`，否则沿用运行目录下的 `myxz-result/Translations`。

```shell
node "<技能目录>/scripts/myxz.mjs" translate --input "<图片路径、目录或 URL>" --source "中文" --target "英文" --client workbuddy
```

如果返回 `missing_dependencies`，在实际技能目录运行一次 `npm install --no-audit --no-fund`，成功后重试原命令。若安装失败，反馈具体阻塞，避免自动重复安装。原始图片会保留。

在 VOKWA 中使用宿主的 Skill Runtime 执行 `index.js` 并准备依赖。已有私密 VK 时才传入 `config.vk`；首次授权时可省略。`clientType` 可设为 `vokwa`。宿主返回 `runtimeHandled: true` 时，按宿主提示反馈。

支持的源语言为中文、繁体中文、英文、日语、泰语、俄语、印尼语、马来语、葡萄牙语、西班牙语、法语和德语。目标语言还支持韩语、意大利语、波兰语、荷兰语、土耳其语、越南语和菲律宾语。不支持用户指定的源语言时，给出可用选项，由用户选择。

## 平台原生调用

如果宿主明确支持直接调用 `index.js` 并注入技能配置，调用默认导出的 `run({ input, sourceLanguage, targetLanguage, mainImageProtection, saveDir, config })`。`input` 可以是路径、URL、目录、逗号分隔的字符串或路径/URL 数组。执行器优先使用宿主注入的 `config.vk`；`vk` 参数仅供受控内部测试。没有宿主注入的凭证时，使用上面同样的环境变量和本地配置文件。

## 返回结果

根据 `counts.success`、`counts.noText`、`counts.failed` 总结图片数量，给出 `saveDir`、`results[].localPath`、可用的 `resultUrl` 和 `editorUrl`。部分成功时先交付成功结果，再用 `errors` 列出失败图片及原因。涉及认证拒绝时，提示用户核对或更新已配置的 VK，避免重复提交同一批图片。

后端 `data.status === 300` 表示图片上无文字。执行器会停止轮询、缓存该结果，并记入 `skipped` 和 `counts.noText`，无需重试。一批只有无文字图片且没有真正失败时，整体状态为 `completed`。单张图片失败时，执行器继续处理其余图片。
