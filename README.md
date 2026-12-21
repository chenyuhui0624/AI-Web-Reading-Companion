# AI 网页阅读伴侣

**AI Web Reading Companion** is a lightweight Edge extension for organizing reading excerpts and personal thoughts into ChatGPT web conversations. It works locally without an API key or a separate server.

将网页阅读摘录、个人思考与 ChatGPT 网页对话连接起来。使用已有的 ChatGPT 网页账号，消息由你手动发送。

## 主要功能

- 主动读取剪贴板，预览原文并查看字符数量。
- 编辑多行个人想法，生成讨论模板。
- 本地管理书籍，绑定并复用对应的 ChatGPT 对话。
- 未绑定时查找已有 ChatGPT 标签页，找不到则打开首页。

## 使用场景与演示

适合在微信读书或其他网页阅读时摘录文字，结合自己的问题继续讨论。

以下演示使用虚构书名与原创测试文字，不含个人账号或真实书籍内容。

![书籍管理](docs/images/01-library.png)

*书籍管理页面，使用独立测试环境中的扩展截图，底部状态为演示提示。*

![弹窗预览](docs/images/02-popup.png)

*扩展弹窗，使用模拟剪贴板文本展示预览与想法输入。*

![阅读场景示意](docs/images/03-reading-demo.png)

*本地虚构阅读页面与弹窗截图组合展示。*

![讨论模板预览](docs/images/04-discussion-preview.png)

*本地讨论模板示意，未连接 ChatGPT。*

## 安装

1. 下载并解压项目，保留目录。
2. 在 Edge 地址栏打开 `edge://extensions`，开启「开发人员模式」。
3. 点击「加载解压缩的扩展」，选择项目中的 `src` 目录。
4. 在扩展菜单中找到「AI 网页阅读伴侣」，按需固定到工具栏。

## 使用方法

### 绑定会话

1. 在扩展中添加书籍，或打开「书籍管理」管理书籍。
2. 在 ChatGPT 网页打开该书的具体对话。
3. 保持该对话标签页处于活动状态，点击扩展，选择书籍并点击「绑定当前会话」。

仅接受有效的 `chatgpt.com` 对话地址。匹配会话时忽略查询参数和锚点。

### 讨论摘录

1. 在阅读网页主动复制原文。
2. 打开扩展，选择书籍并点击「读取剪贴板」。
3. 检查原文，在「我的想法」中输入问题或感想。
4. 点击「与 ChatGPT 讨论」，扩展将模板写入系统剪贴板并切换或打开 ChatGPT。
5. 在 ChatGPT 中按 Ctrl+V，检查后自行发送。

## 权限说明

| 权限 | 用途 |
| --- | --- |
| `clipboardRead` | 点击读取按钮时读取纯文本 |
| `clipboardWrite` | 点击讨论按钮时将模板写入剪贴板 |
| `storage` | 本地保存书籍和会话绑定 |
| `https://chatgpt.com/*` | 识别对应的 ChatGPT 标签页 |

## 数据存储与隐私

书名、书籍 ID、会话地址、创建时间和当前书籍 ID 保存在扩展的 `chrome.storage.local` 中。原文和想法仅留在弹窗内，不写入扩展存储。讨论按钮会覆盖系统剪贴板，请留意其中原有内容。

扩展不上传阅读内容，不读取 Cookie、Token 或聊天记录，不调用 ChatGPT 内部 API，不注入 ChatGPT 页面，也不会自动发送消息。你手动发送至 ChatGPT 的内容由该服务按其条款处理。

本项目是独立第三方工具，与 OpenAI、ChatGPT 和腾讯微信读书没有官方隶属关系。

## 已知限制

- 剪贴板可能在读取前被其他操作替换。
- 关闭弹窗后，未保存的原文和想法会丢失。
- 绑定仅支持带 UUID 的对话地址。多个匹配标签页存在时优先使用活动页。
- 尚未实现自动识别书名、章节、阅读进度、阅读历史或云同步。
- 扩展无法读取聊天记录来确认会话内容。会话能否打开取决于当前账号的访问权限。

## 项目结构

- `src/` 正式扩展
- `experiments/` 独立的选文、复制事件和剪贴板实验
- `docs/images/` 脱敏演示图
- `docs/DEVELOPMENT_LOG.md` 开发记录
- `releases/` 发布包预留目录

## Contributions are welcome!

欢迎提交 Bug、功能建议和改进意见，也欢迎 Fork 项目、开发衍生版本，通过 Pull Request 提交改进，或分享基于本项目制作的作品。

所有贡献以 [MIT License](LICENSE) 为基础。项目允许个人使用、修改、二次开发和再分发，无需另行向原作者申请许可。再分发时须遵守 MIT License，保留版权和许可声明。

提交前请确认没有未经授权的第三方代码、个人隐私信息或敏感凭据。详见 [贡献指南](CONTRIBUTING.md)。

## 许可证

采用 [MIT License](LICENSE)。
