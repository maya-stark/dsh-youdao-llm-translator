# 安全策略

## 支持范围

安全修复面向最新发布的 `1.1.x` 版本。

## 报告漏洞

请通过本仓库的 [GitHub Security Advisories](https://github.com/maya-stark/dsh-youdao-llm-translator/security/advisories/new) 私密报告漏洞，不要先开公开 Issue。报告里请包含：受影响的版本、复现步骤、影响范围，以及你建议的修复方式。请不要附上真实的应用密钥、`.credentials.yaml`、设置文件或任何其他个人凭据。

如果你怀疑应用密钥已经泄露，请立刻在有道智云控制台重置密钥，然后在本机设置页重新保存。

## 数据边界

- 应用密钥只保存在 DSH 的凭据存储中（记录键 `dsh-youdao-llm-translator/app-secret`），不会回显到设置页或写入设置文件。
- 只有点击悬浮翻译按钮后，选中的文本（截取前 5000 字）才会发送到有道官方接口 `https://openapi.youdao.com/proxy/http/llm-trans`。
- 临时缓存仅在当前 Host 进程内存中，不持久化，响应中不包含应用密钥。
