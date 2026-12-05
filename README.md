
# 🎨 妙言小智 (PicTech.cc) 专业级图片翻译 Skill

**—— OpenClaw / WorkBuddy / accio work / codex 生态中为跨境电商而生的生产级 AI [图像翻译](https://www.pictech.cc)解决方案**

<img width="1500" height="750" alt="spliced-hd-1778153629206" src="https://github.com/user-attachments/assets/f6e5c8c5-aaa2-4b9a-972b-5693b2dd8b09" />


## 🌟 核心价值

在亚马逊、Shopify、TikTok Shop 等跨境电商业务中，[图片素材的本地化](https://www.pictech.cc)质量直接决定了点击率与转化率。本 [图片翻译Skill](https://www.pictech.cc) 由 **[妙言小智 (PicTech.cc)](https://www.pictech.cc)** 官方出品，专为 AI Agent 设计，提供高度自动化、视觉无损的图片翻译能力。

### 为什么选择妙言小智？
*   **完美还原排版**：采用前沿的 OCR 识别与图像后期修补技术，翻译后文字完美嵌入原图位置，保持原有的字体风格、颜色与排版美感。
*   **VK 一次配置**：在系统终端录入一次 VK，之后在同一电脑、同一账户下运行时会自动读取。
*   **强大的批量处理**：支持单个 URL、本地单张图片，甚至整个产品素材文件夹的递归处理，极速完成整店素材本地化。
*   **预览与反馈直观**：任务完成后提供结构化报告，支持直接在对话框渲染翻译后的预览图（resultUrl），并同步保存至本地。
*   **缓存加速机制**：内置智能缓存，相同素材重复翻译不消耗 API 额度，大幅提升响应速度。

---

## 🛠️ 安装与配置

本 Skill 适用于 **OpenClaw**、**WorkBuddy**、**Codex** 等支持标准 Agent Skills 的环境。

### WorkBuddy 首次配置 VK

准备好 **Node.js 20+**。在 WorkBuddy 打开「专家·技能·连接器」→「技能」→「添加技能」→「上传技能」，导入完整的技能目录或 ZIP。已安装新版的用户可以直接检查 VK。 [WorkBuddy 技能安装说明](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)

1. 在 WorkBuddy 说“检查妙言小智图片翻译的 VK”。已配置时会直接返回 `ready`；需要配置时会给出含实际安装路径的命令。
2. 获取 VK 后，在自己的系统终端运行该命令，按提示粘贴 VK 并回车。输入不会显示。 [妙言小智 VK 获取入口](https://www.pictech.cc/newpictech/skills/openclaw-image-translation-skill)
3. 回到 WorkBuddy 发起翻译。想先验证配置，可以再次说“检查妙言小智图片翻译的 VK”。

也可以在完整技能目录打开终端，直接运行以下命令。仅在 `check-vk` 报缺少 VK 时运行 `setup-vk`。检查和录入均可离线完成，无需安装 npm 依赖。

```shell
node scripts/myxz.mjs check-vk
node scripts/myxz.mjs setup-vk
```

`setup-vk` 把密钥保存在当前账户的 `~/.pictech/myxz-image-translator/vk` 本地文件中。重装或更新技能后，同一账户仍能读取该配置。已管理凭证的环境也可向技能运行进程注入 `MYXZ_IMAGE_TRANSLATOR_VK`，它优先于本地文件。平台直接调用 `index.js` 时可优先注入 `config.vk`，原有 `vk` 参数仍兼容内部测试。请在自己的终端录入 VK，避免将其复制到聊天或写入项目文件。

### 翻译依赖

首次翻译提示缺少依赖时，从完整技能目录运行 `npm install --no-audit --no-fund`。源码可通过 `git clone https://github.com/pictechai/myxz-image-translator-skill.git` 获取。

---

## 🚀 快速上手 (Prompt 示例)

### 场景 A：翻译单张本地图片
> "请帮我用妙言小智翻译桌面上的 `product_info.jpg`，中文翻译成英文。"

### 场景 B：批量处理整个文件夹
> "使用妙言小智图片翻译 Skill，把 `D:/Shopify/Listing_01` 文件夹里的所有产品图翻译成日文，源语言是中文。"

### 场景 C：翻译网络图片 URL
> "翻译这张亚马逊主图：https://example.com/item.jpg，中文转德文。"

---

## 📋 输入参数说明 (Inputs)

| 参数 | 必填 | 类型 | 说明 |
| :--- | :--- | :--- | :--- |
| `input` | **是** | String | 支持：本地文件路径、图片 URL、或文件夹路径（批量处理） |
| `sourceLanguage` | 否 | String | 默认 `中文`，也支持 `繁体中文`、`英文`、`日语` 等 |
| `targetLanguage` | 否 | String | 默认：`英文`。支持：英、日、韩、法、德、西、泰、俄等 19 种主流语种 |
| `saveDir` | 否 | String | 默认路径：`./myxz-result/Translations` |

---

## 📦 输出规范

任务执行后，Skill 将返回标准的结构化 JSON 报告，方便 AI Agent 解析并展示给用户：

```json
{
  "任务状态": "翻译完成",
  "成功数量": 1,
  "失败数量": 0,
  "结果": [
    {
      "文件": "listing_main.jpg",
      "任务ID": "TR_88291024",
      "预览": "https://pictech.top/preview/xxx.jpg",
      "本地路径": "C:/Users/Admin/myxz-result/Translations/listing_main_EN.jpg"
    }
  ]
}
```

---

## 🔐 安全与隐私

*   **API 加密**：后端服务由 `https://stableai.com.cn` 提供，所有传输均通过 HTTPS 加密。
*   **数据脱敏**：API Key (VK) 严禁出现在任何日志或返回体中。
*   **隐私保护**：图片仅用于实时 AI 推理服务，不做持久化存储。
*   **本地配置**：终端录入的 VK 以文本保存于当前账户目录，macOS 和 Linux 上由脚本以仅当前用户可读写的权限创建。

---

## 📬 关于妙言小智 (PicTech)

妙言小智致力于通过 AI 技术赋能跨境电商，提供高质量的图片与文案本地化方案。

*   **官方网站**: [妙言小智](https://pictech.cc)
*   **技术支持**: 若遇到 Skill 调用问题，请通过官网联系客服或在仓库提交 Issue。

---

**立即开始，让 AI 助您的产品素材跨越语言鸿沟！** 🌍
