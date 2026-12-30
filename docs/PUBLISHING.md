# 发布与收录记录

本文件记录「有道划词翻译」1.1.0 的发布信息、已完成检查和 dshmarket 收录步骤。

## 1.1.0 发布信息

- GitHub：<https://github.com/maya-stark/dsh-youdao-llm-translator>
- npm：<https://www.npmjs.com/package/dsh-youdao-llm-translator>
- GitHub Release：<https://github.com/maya-stark/dsh-youdao-llm-translator/releases/tag/v1.1.0>（附 npm 同款 tarball，SHA-256 `200458b13882aa18f744a77461389aad862ce614787b2e77580110854659b4a7`）
- 默认分支：`main`
- 市场分类：`ui`
- 市场收录条目：[market-entry.yml](market-entry.yml)
- 许可证：MIT，版权人 `maya-stark`

## 已完成检查

- `npm run check` 与 `npm test`：17 项通过、0 项失败、1 项跳过（live 用例需显式开启）。
- `npm pack --dry-run`：25 个文件，包含运行时代码、locale、`icon.png`、`docs/marketplace-icon.png`、2 张截图、`screenshots.json`、README、LICENSE 与 CHANGELOG；不包含凭据、备份、`node_modules` 或 `.tgz`。
- 真实 DSH `0.4.0-rc.2` 中插件 `v1.1.0` 已启用，设置页与插件列表显示 `icon.png`，中文概述页正常渲染。
- 市场条目已用上游 `validateEntries` 做结构校验，字段、分类、描述与图标 URL 均通过。

## dshmarket 收录

dshmarket 的插件列表来自 `awesome-dsh-plugin/awesome-dsh-plugin`，不是向 `dsh-market/dsh-market` 应用仓库提交。收录要求：

- 公开 GitHub 仓库创建满 **1 天**；
- 仓库带 `dsh-plugin` topic；
- `package.json` 声明 `dsh.bundle`；
- npm 包的 `repository` 指回收录仓库；
- 向 `awesome-dsh-plugin` 提交一个新增文件 `data/plugins/maya-stark__dsh-youdao-llm-translator.yml`，内容与 [market-entry.yml](market-entry.yml) 相同；不要手动改生成的 README。

提交后等待上游 CI 与维护者评审；合并后站点和 dshmarket 才会收录。

## 后续发版

1. 更新 `package.json` 版本与 `CHANGELOG.md`。
2. 运行 `npm run check`、`npm test`、`npm pack --dry-run`。
3. 提交并推送 `main`，创建对应版本 tag。
4. 运行 `npm publish --access public`。
5. 验证 `npm view dsh-youdao-llm-translator version dist.tarball`，并在干净 profile 中安装验证。
6. 创建 GitHub Release，附上 npm 同款 tarball 和校验值（默认发布计划包含 GitHub Release）。
7. 仓库创建满 1 天后，向 `awesome-dsh-plugin` 提交 dshmarket 收录 PR。
