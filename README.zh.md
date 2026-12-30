# 有道划词翻译

[English](README.md) | 简体中文

在 DeepSeek Harness 中划选文本，点击选区旁的悬浮按钮，通过有道大模型翻译 API（Lite / Pro）查看译文。

![有道划词翻译结果卡片](screenshots/translation-card.png)

## 使用前准备：注册有道智云并创建应用

本插件不自带公共密钥或免费翻译额度，使用前需要先用自己的有道智云账号获取 **应用ID** 与 **应用密钥**：

1. **登录或注册**：打开 [有道大模型翻译 · 有道智云 AI 开放平台](https://ai.youdao.com/new/modelTranslation.s)，点击页面右上角的「登录/注册」。输入手机号和验证码即可登录，未注册的手机号会自动进入注册流程；也可以选择页面提供的其他登录方式。
2. **创建应用并开通服务**：登录后会自动进入有道智云控制台。在应用列表或应用总览页点击「创建应用」，填写应用名称，选择要接入的「大模型翻译」服务和 API 接入方式，按页面提示完成创建；如果已有应用，请在应用管理中确认已开通大模型翻译服务。
3. **获取并填写凭据**：在应用总览中查看并复制 **应用ID** 与 **应用密钥**，供下一步在插件设置中填写。

> 应用密钥是调用有道接口的凭据，请妥善保管，不要分享给他人或提交到公开仓库。

## 功能

- **悬浮翻译**：会话消息、侧边栏和输入框中的文本都可划选；密码框与本插件设置区域不会触发翻译按钮。
- **译文卡片**：点击译文或原文复制；按住卡片顶部拖动，也可固定或关闭。
- **Lite / Pro 双模型**：Lite 更快，Pro 质量更高，可在设置页切换。
- **临时缓存**：10 分钟内重复翻译相同内容时复用结果，并在卡片上标记「已缓存」。
- **Token 用量**：结果下方与模型名称同一行显示本次消耗的 Token 总数，例如 `English · Lite · 2 tokens`。
- **超长截断提示**：单次最多 5000 字，超出部分截取后在卡片中说明。

## 使用

1. 完成上方「使用前准备」后，打开 **插件 → 有道划词翻译**，选择翻译模型和主语言，填写 **应用ID** 与 **应用密钥**，点击 **保存**。
2. 在会话消息、侧边栏或输入框中划选文本。
3. 点击选区旁的悬浮翻译按钮。
4. 译文卡片出现后，点击译文或原文即可复制；卡片顶部可拖动，右上角可固定或关闭。

主语言为「简体中文」时，中文默认译为英文，其他语言默认译为简体中文。主语言为「English」时，英文默认译为简体中文，中文译为英文，其他语言仍译为英文。

### 临时缓存

缓存方案与「划词翻译」插件（`@tuweizhi/dsh-translator`）的宿主翻译缓存一致：

- 缓存在当前 DSH 进程的宿主内存中，不写入磁盘；有效期 **10 分钟**，最多 **200 条**，满额时按最近最少使用淘汰。
- 缓存键包含模型、主语言、翻译方向与截取后的原文；修改这些设置会重新请求。
- 只缓存成功的翻译，失败结果不缓存；重试会跳过缓存读取。
- 命中缓存时不调用有道接口，结果附带 `cached: true`，卡片显示「已缓存」，Token 记录沿用生成该结果时的那次调用。

![命中临时缓存后的卡片：保留 13 tokens 并显示已缓存](screenshots/cached-result.png)

### Token 用量

请求会带上 `endMessageEnabled=true`，插件从有道返回的结束消息中读取 `data.summary.inputToken` 与 `outputToken`，将二者之和显示在卡片底部模型名称之后。低于 1000 直接显示数字，达到 1000 时用 `k` 缩写（如 `1.2k tokens`），与「划词翻译」插件的结果 Token 显示一致。若接口未返回用量或返回 0，则按原文和译文长度估算（同一套回退公式，结果中的 `tokensEstimated` 为 `true`）。

## 有道接口

- 接口：`POST https://openapi.youdao.com/proxy/http/llm-trans`
- 请求：`application/x-www-form-urlencoded`
- 响应：SSE；插件使用 `streamType=full` 读取完整译文
- 模型：Lite → `handleOption=3`，Pro → `handleOption=0`
- 鉴权：`signType=v3`，`sign=sha256(appKey+input+salt+curtime+应用密钥)`；超过 20 字符时，`input` 为前 10 字符 + 长度 + 后 10 字符
- Token：`endMessageEnabled=true`；返回 `data.summary.inputToken` / `outputToken`（字符串），也兼容旧版 `eventTokenUsage`
- 限制：单次最多 5000 字符，超出部分截取并在卡片中提示

官方文档：<https://ai.youdao.com/DOCSIRMA/html/trans/api/dmxfy/>

> 这个接口使用「应用ID + 应用密钥」签名，不使用 API Key。API Key 属于有道其他大模型网关的鉴权方式，不能替代本接口的签名参数。

## 凭据与数据

- 应用ID、模型、主语言保存在 `$DSH_HOME/dsh-youdao-llm-translator/<profile>/settings.json`。
- 应用密钥只保存在 DSH 的凭据存储中（记录键 `dsh-youdao-llm-translator/app-secret`），不会回显到设置页或写入设置文件。
- 只有点击悬浮翻译按钮时，选中的文本（最多前 5000 字）才会发送到有道。插件没有免费公共接口、独立输入面板、词典或历史记录。
- 临时缓存只存在于当前运行的宿主内存中，插件重新加载或 DSH 重启后清空。
- 设置修改保存后，下一次翻译立即生效，无需重启。

## 安装

从 npm 安装：

```sh
dsh plugin --profile desktop add dsh-youdao-llm-translator
```

也可以从 GitHub 安装：

```sh
dsh plugin --profile desktop add github:maya-stark/dsh-youdao-llm-translator
```

开发时可通过 DSH 的 **插件 → 添加插件** 把本目录作为本地目录安装；开发环境中也可以使用 `plugin_manager` 的 `install_bundle`，目标为当前源码目录。

> npm 新版本发布后的 24 小时内，pnpm 可能不会自动选中最新版本；要立即安装本版本，请显式指定版本号：`dsh plugin --profile desktop add dsh-youdao-llm-translator@1.1.0`。

仓库地址：<https://github.com/maya-stark/dsh-youdao-llm-translator>；npm：<https://www.npmjs.com/package/dsh-youdao-llm-translator>。

## 项目结构

```text
index.js            Host 入口：设置路由、缓存、通话有道
client.js           Web 客户端：悬浮按钮、译文卡片、设置页
lib/youdao.js       有道签名、方向判断、SSE 与 Token 解析
lib/cache.js        10 分钟 / 200 条的宿主内存 LRU 缓存
lib/settings.js     设置文件与 DSH 凭据存储
locale/             插件标题、说明与概述页文档声明
docs/               概述页说明与发布清单
test/               单元测试与宿主集成测试
```

## 开发与测试

运行时没有第三方依赖，也不需要构建：

```sh
npm run check
npm test
```

实时接口测试为可选项，只从环境变量读取凭据：

```sh
YOUDAO_LIVE_TEST=1 YOUDAO_APP_ID=... YOUDAO_APP_SECRET=... node --test test/live.test.mjs
```

其中「你好 → Hello」的真实验证返回 `tokens: {"input":1,"output":1}`，`tokensEstimated: false`。

## 参与贡献

欢迎提交 Issue 和 PR，先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。报告安全问题时请按 [SECURITY.md](SECURITY.md) 私下联系，不要在公开 Issue 中粘贴应用密钥或完整的凭据文件。

## 许可证

[MIT](LICENSE) © 2026 maya-stark

## 商标声明

「有道」及有道智云是有道（网易有道）的商标或服务名。本项目是未获有道官方背书的第三方开源插件。
