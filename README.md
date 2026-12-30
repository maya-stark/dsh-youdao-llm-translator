# Youdao word-selection translation

English | [简体中文](README.zh.md)

Select text in DeepSeek Harness, click the floating button beside the selection, and read the translation from Youdao's large-model translation API (Lite or Pro).

![A Youdao word-selection translation card](screenshots/translation-card.png)

## Before you start: register with Youdao Zhiyun and create an app

The plugin does not include a shared key or a free translation quota. Before use, get your own Youdao Zhiyun **App ID** and **App Secret**:

1. **Sign in or register**: open [Youdao Large Model Translation on the Youdao Zhiyun AI Open Platform](https://ai.youdao.com/new/modelTranslation.s) and click **登录/注册** (Sign in / Register) in the top-right corner. Enter your phone number and the verification code to sign in; an unregistered number enters the registration flow automatically. You can also use the other sign-in methods offered on the page.
2. **Create an app and enable the service**: after signing in, you arrive at the Youdao Zhiyun console. Click **创建应用** (Create app) in the app list or app overview, enter an app name, select the **大模型翻译** (large-model translation) service and the API access method, and follow the on-page prompts to finish. If you already have an app, confirm in app management that the large-model translation service is enabled.
3. **Get and save the credentials**: copy the **App ID** (应用ID) and **App Secret** (应用密钥) from the app overview; you will enter them in the plugin settings.

> The App Secret is the credential for calling Youdao. Keep it private; do not share it or commit it to a public repository.

## Features

- **Translate from anywhere**: select text in conversation messages, the sidebar or text inputs. Password fields and this plugin's own settings area never show the translate button.
- **A translation card**: click the translation or source to copy it; drag the card by its top area, or pin or close it.
- **Lite and Pro models**: Lite is faster; Pro is higher quality. Switch in the settings page.
- **Temporary cache**: translating the same content again within 10 minutes reuses the answer and marks the card as cached.
- **Token usage**: below the result, on the same line as the model name, the card shows the number of tokens used by the translation, for example `English · Lite · 2 tokens`.
- **Clipping notice**: a request translates at most 5,000 characters; the card says when text was clipped.

## Usage

1. Complete the preparation above, then open **Plugins → Youdao word-selection translation**, choose the model and primary language, enter the **App ID** and **App Secret** you obtained, then click **Save**.
2. Select text in a conversation message, the sidebar or an input.
3. Click the floating translate button beside the selection.
4. Click the translation or the source to copy it. Drag the card by its top area, or pin or close it from the top-right actions.

With Simplified Chinese as the primary language, Chinese goes to English and other languages go to Simplified Chinese. With English as the primary language, English goes to Simplified Chinese, Chinese goes to English, and other languages still go to English.

### Temporary cache

The cache follows the same scheme as the Host translation cache in the translator plugin (`@tuweizhi/dsh-translator`):

- It lives in the Host process memory of the running DSH instance and is never written to disk: a **10-minute** lifetime, at most **200 entries**, and least-recently-used eviction.
- The key covers the model, primary language, translation direction and clipped source text. Changing one of these settings makes a new request.
- Only successful translations are cached; failures are not. Retries bypass the cache read.
- A cache hit makes no Youdao request. The result carries `cached: true`, the card shows **Cached**, and its token record is the one from the call that produced the answer.

![A cached card: the 13-token record is kept and the card is marked Cached](screenshots/cached-result.png)

### Token usage

Each request sends `endMessageEnabled=true`. The plugin reads `data.summary.inputToken` and `outputToken` from Youdao's closing message and appends their sum after the model name in the card footer. Below 1,000 the plain number is shown; from 1,000 it uses a `k` suffix (`1.2k tokens`), matching the token display of the translator plugin. When the API omits usage or reports zero, the plugin estimates usage from the source and translation lengths with the same fallback formula, and marks the result `tokensEstimated: true`.

## Youdao API

- Endpoint: `POST https://openapi.youdao.com/proxy/http/llm-trans`
- Request: `application/x-www-form-urlencoded`
- Response: SSE; the plugin requests `streamType=full` and reads the complete translation
- Models: Lite → `handleOption=3`, Pro → `handleOption=0`
- Authentication: `signType=v3`, `sign=sha256(appKey+input+salt+curtime+App Secret)`; for text over 20 characters, `input` is the first 10 characters + length + last 10 characters
- Tokens: `endMessageEnabled=true`; the current response carries `data.summary.inputToken` / `outputToken` as strings, and the legacy `eventTokenUsage` shape is also accepted
- Limit: 5,000 characters per request; longer text is clipped and marked in the card

Official documentation: <https://ai.youdao.com/DOCSIRMA/html/trans/api/dmxfy/>

> This endpoint is signed with an **App ID + App Secret** and does not use an API Key. API Keys belong to Youdao's other large-model gateways and cannot replace the signature fields of this endpoint.

## Credentials and data

- App ID, model, and primary language are stored in `$DSH_HOME/dsh-youdao-llm-translator/<profile>/settings.json`.
- The App Secret is stored only in DSH's credential store under `dsh-youdao-llm-translator/app-secret`. It is never returned to the settings page or written to the settings file.
- Selected text (at most the first 5,000 characters) is sent to Youdao only after the floating translate button is clicked. The plugin contains no free public translation endpoint, standalone input panel, dictionary, or history.
- The temporary cache lives only in the running Host process and is cleared when the plugin reloads or DSH restarts.
- Saved settings apply to the next translation without a restart.

## Install

Install from npm:

```sh
dsh plugin --profile desktop add dsh-youdao-llm-translator
```

Or install from GitHub:

```sh
dsh plugin --profile desktop add github:maya-stark/dsh-youdao-llm-translator
```

For local development, open **Plugins → Add plugin** in DSH and choose this directory as a local bundle. In a development environment, `plugin_manager` `install_bundle` can also be given this source directory's absolute path.

> Within 24 hours of a new npm release, pnpm may not select the newest version automatically. To install this release immediately, specify the version explicitly: `dsh plugin --profile desktop add dsh-youdao-llm-translator@1.1.0`.

Repository: <https://github.com/maya-stark/dsh-youdao-llm-translator>; npm: <https://www.npmjs.com/package/dsh-youdao-llm-translator>.

## Project layout

```text
index.js            Host entry: settings routes, cache and Youdao calls
client.js           Web client: floating button, translation card and settings page
lib/youdao.js       Youdao signing, direction detection, SSE and token parsing
lib/cache.js        10-minute / 200-entry Host memory LRU cache
lib/settings.js     Settings file and DSH credential storage
locale/             Localized title, description and overview document declaration
docs/               Overview documents and publishing checklist
test/               Unit tests and Host integration tests
```

## Development and tests

There are no third-party runtime dependencies and no build step:

```sh
npm run check
npm test
```

The live API check is opt-in and reads credentials only from the environment:

```sh
YOUDAO_LIVE_TEST=1 YOUDAO_APP_ID=... YOUDAO_APP_SECRET=... node --test test/live.test.mjs
```

The real 「你好 → Hello」 check returned `tokens: {"input":1,"output":1}` with `tokensEstimated: false`.

## Contributing

Issues and pull requests are welcome; read [CONTRIBUTING.md](CONTRIBUTING.md) first. For security reports, follow [SECURITY.md](SECURITY.md) and do not paste an App Secret or a full credential file into a public issue.

## License

[MIT](LICENSE) © 2026 maya-stark

## Trademark notice

Youdao and Youdao Zhiyun are trademarks or service names of NetEase Youdao. This is an unofficial third-party open-source plugin and is not endorsed by Youdao.
