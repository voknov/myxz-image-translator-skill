---
name: myxz-image-translation
description: 用妙言小智（PicTech.cc）翻译本地图片、文件夹里的商品图和图片 URL，支持批量翻译和主图保护。也用于首次配置或检查此技能的 VK。
---

# 妙言小智图片翻译

## WorkBuddy 第一次使用

以当前加载的 `SKILL.md` 所在目录为技能目录。把命令中的占位符替换成该目录的实际绝对路径，再调用同目录下的 `scripts/myxz.mjs`。如果入口脚本不存在，请用户在 WorkBuddy 里重新导入新版完整技能目录或 ZIP，避免只导入 `SKILL.md`。

用户只要求安装、配置或检查 VK 时，运行一次下列命令。该检查只确认当前运行环境能否读到 VK，不联网、不安装依赖。

```shell
node "<技能目录>/scripts/myxz.mjs" check-vk
```

用户已经要求翻译时，直接运行下节的 `translate` 命令，其中会先检查 VK。凭证检查和翻译都只读取 `MYXZ_IMAGE_TRANSLATOR_VK` 与当前运行用户的 `~/.pictech/myxz-image-translator/vk`，顺序为环境变量在先、本地文件在后。`ready` 表示已读到 VK，实际有效性在翻译时由服务端确认。

- `missing_api_key`：到此结束本次任务。把下面的终端命令换成真实路径发给用户，说明这一步只需配置一次，并附上 [妙言小智 VK 获取入口](https://www.pictech.cc/newpictech/skills/openclaw-image-translation-skill)。
- `vk_config_unreadable`：提示用户检查返回的配置路径和当前运行账户的读取权限。用户修复后再运行 `check-vk`。
- 如果 `node` 不可用，提示在 WorkBuddy 的执行环境安装 Node.js 20+ 后重试。

```shell
node "<技能目录>/scripts/myxz.mjs" setup-vk
```

给用户的提示：“请在自己的系统终端运行上面的命令，按提示粘贴 VK 并回车。输入不会显示。保存后回到 WorkBuddy 重新发起翻译即可。” 用户可用 `check-vk` 确认同一执行环境已经能读取 VK。

Agent 不运行交互式 `setup-vk`，不在技能目录、宿主应用配置、历史对话或其他项目中搜索密钥，不要求用户把 VK 发到聊天中，也不把 VK 放到命令参数、日志或报告中。

## 执行翻译

用同一条命令执行整批翻译，避免为每张图重跑配置检查。支持单张本地图片、图片目录或 HTTP(S) 图片 URL。多张图片可重复传 `--input`，也可用逗号分隔的单个输入。默认源语言 `中文`、目标 `英文`。只有用户要求保护商品本体、主图主体或 Logo 时才传 `--protect-main-image`。用户指定输出目录时传 `--save-dir`，否则沿用运行目录下的 `myxz-result/Translations`。

```shell
node "<技能目录>/scripts/myxz.mjs" translate --input "<图片路径、目录或 URL>" --source "中文" --target "英文"
```

如果返回 `missing_dependencies`，在实际技能目录运行一次 `npm install --no-audit --no-fund`，成功后重试原命令。若安装失败，反馈具体阻塞，避免自动重复安装。原始图片会保留。

支持的源语言为中文、繁体中文、英文、日语、泰语、俄语、印尼语、马来语、葡萄牙语、西班牙语、法语和德语。目标语言还支持韩语、意大利语、波兰语、荷兰语、土耳其语、越南语和菲律宾语。不支持用户指定的源语言时，给出可用选项，由用户选择。

## 平台原生调用

如果宿主明确支持直接调用 `index.js` 并注入技能配置，调用默认导出的 `run({ input, sourceLanguage, targetLanguage, mainImageProtection, saveDir, config })`。`input` 可以是路径、URL、目录、逗号分隔的字符串或路径/URL 数组。执行器优先使用宿主注入的 `config.vk`；`vk` 参数仅供受控内部测试。没有宿主注入的凭证时，使用上面同样的环境变量和本地配置文件。

## 返回结果

根据 `counts.success`、`counts.noText`、`counts.failed` 总结图片数量，给出 `saveDir`、`results[].localPath`、可用的 `resultUrl` 和 `editorUrl`。部分成功时先交付成功结果，再用 `errors` 列出失败图片及原因。涉及认证拒绝时，提示用户核对或更新已配置的 VK，避免重复提交同一批图片。

后端 `data.status === 300` 表示图片上无文字。执行器会停止轮询、缓存该结果，并记入 `skipped` 和 `counts.noText`，无需重试。一批只有无文字图片且没有真正失败时，整体状态为 `completed`。单张图片失败时，执行器继续处理其余图片。
