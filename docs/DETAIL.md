# Youdao word-selection translation

![A Youdao word-selection translation card showing “你好，很高兴认识你！” for “Hello, nice to meet you!”, with 简体中文 · Lite · 13 tokens in the footer](preview.png)

When you meet an unfamiliar phrase in DeepSeek Harness, you do not need to switch windows: select the text, click the floating button beside the selection, and read the translation next to the original.

## Before you start: register with Youdao Zhiyun and create an app

The plugin does not include a shared key or a free translation quota. Before use, get your own Youdao Zhiyun **App ID** and **App Secret**:

1. **Sign in or register**: open [Youdao Large Model Translation on the Youdao Zhiyun AI Open Platform](https://ai.youdao.com/new/modelTranslation.s) and click **登录/注册** (Sign in / Register) in the top-right corner. Enter your phone number and the verification code to sign in; an unregistered number enters the registration flow automatically. You can also use the other sign-in methods offered on the page.
2. **Create an app and enable the service**: after signing in, you arrive at the Youdao Zhiyun console. Click **创建应用** (Create app) in the app list or app overview, enter an app name, select the **大模型翻译** (large-model translation) service and the API access method, and follow the on-page prompts to finish. If you already have an app, confirm in app management that the large-model translation service is enabled.
3. **Get and save the credentials**: copy the **App ID** (应用ID) and **App Secret** (应用密钥) from the app overview. Then open **Plugins → Youdao word-selection translation** in DSH, choose the model and primary language, enter both values, and click **Save**.

> The App Secret is the credential for calling Youdao. Keep it private; do not share it or commit it to a public repository.

## What you can do

- **Translate anywhere**: select text in conversation messages, the sidebar and text inputs. Password fields and this plugin's own settings area never trigger translation.
- **Two Youdao large models**: choose Lite for speed or Pro for quality in the settings page.
- **A translation card**: click the translation or the source text to copy it; drag the card by its top area, or pin or close it.
- **Token usage at a glance**: below the translation, on the same line as the model name, the card shows the total input and output tokens used by the call, for example `2 tokens` or `1.2k tokens`. This matches the token display of the translator plugin.
- **A temporary cache**: the same text, model, primary language and direction within 10 minutes reuses the previous answer and is marked **Cached** on the card.

## Get started in three steps

1. Complete the preparation above, then open **Plugins → Youdao word-selection translation**, choose the model and primary language, enter the **App ID** and **App Secret** you obtained, and click **Save**.
2. Select some text.
3. Click the floating translate button beside the selection. The translation appears in a card; click it to copy.

With Simplified Chinese as the primary language, Chinese goes to English and other languages go to Simplified Chinese. With English as the primary language, English goes to Simplified Chinese, Chinese goes to English, and other languages go to English. Each request translates at most 5,000 characters; the rest is clipped and the card says so.

## Cache and token details

- The cache lives in the Host process memory of the running DSH instance: at most 200 entries, a 10-minute lifetime, and least-recently-used eviction. It is never written to disk and starts empty after a plugin reload or a DSH restart.
- Only successful translations are cached. A changed model or language setting produces a different cache key and makes a new request; retries after a failure never reuse an error.
- A cache hit makes no Youdao API call. The card keeps the token record of the call that produced the cached answer and shows **Cached**.
- Token counts come from the usage summary returned by Youdao for that call. When the API omits usage or reports zero, the plugin estimates usage from the source and translation lengths. The card shows input plus output.

## Data and permissions

- You need your own Youdao App ID and App Secret with the large-model translation service enabled. The plugin ships no shared key and no free translation endpoint.
- Selected text (at most the first 5,000 characters) is sent to Youdao only after you click the floating translate button. Selecting text alone sends nothing.
- The App ID, model and primary language are stored in `$DSH_HOME/dsh-youdao-llm-translator/<profile>/settings.json` on this machine. The App Secret is stored only in DSH's credential store, is never shown again in settings, and is never written to the settings file.
- Cards and the temporary cache exist only for the current run. Turning the plugin off removes the floating button, cards and token display; saved settings remain.
- This is an unofficial third-party open-source plugin, not affiliated with or endorsed by NetEase Youdao.
