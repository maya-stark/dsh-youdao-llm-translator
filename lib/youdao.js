import { createHash, randomUUID } from 'node:crypto'

/** Official Youdao large-model translation endpoint (see the plugin README). */
export const YOUDAO_ENDPOINT = 'https://openapi.youdao.com/proxy/http/llm-trans'

/** The API accepts at most 5000 characters of input text. */
export const MAX_TEXT_CHARS = 5000

/** handleOption values documented by Youdao. */
export const MODEL_OPTIONS = Object.freeze({ lite: '3', pro: '0' })

export const PRIMARY_LANGUAGES = Object.freeze(['zh-Hans', 'en'])

export const MODEL_NAMES = Object.freeze({ lite: 'Lite', pro: 'Pro' })

export const DEFAULT_SETTINGS = Object.freeze({
  model: 'lite',
  primaryLanguage: 'zh-Hans',
  appId: '',
})

export class YoudaoError extends Error {
  constructor(code, message, detail = {}) {
    super(message)
    this.name = 'YoudaoError'
    this.code = String(code)
    this.requestId = detail.requestId || ''
  }
}

const HAN = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/
const KANA = /[\u3040-\u30FF]/
const HANGUL = /[\uAC00-\uD7AF]/
const ASCII_TEXT = /^[\x09\x0A\x0D\x20-\x7E]+$/
const TOKEN_CJK = /[\u3400-\u4DBF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/g

/** Normalize settings read from disk or received from the browser. */
export function normalizeSettings(value) {
  const input = value !== null && typeof value === 'object' ? value : {}
  return {
    model: input.model === 'pro' ? 'pro' : 'lite',
    primaryLanguage: input.primaryLanguage === 'en' ? 'en' : 'zh-Hans',
    appId: typeof input.appId === 'string' ? input.appId.trim() : '',
  }
}

/**
 * Pick the translation direction for a selection.
 *
 * Chinese selections go to English. Other selections default to the primary
 * language; when English is primary, English selections go to Simplified
 * Chinese while other source languages still go to English.
 */
export function resolveDirection(text, primaryLanguage = 'zh-Hans') {
  const value = String(text || '')
  const likelyChinese = HAN.test(value) && !KANA.test(value) && !HANGUL.test(value)
  if (likelyChinese) {
    return { from: 'zh-CHS', to: 'en', target: 'en', targetName: 'English' }
  }
  if (primaryLanguage === 'en') {
    const likelyEnglish = /[A-Za-z]/.test(value) && ASCII_TEXT.test(value)
    if (likelyEnglish) {
      return { from: 'auto', to: 'zh-CHS', target: 'zh-Hans', targetName: '简体中文' }
    }
    return { from: 'auto', to: 'en', target: 'en', targetName: 'English' }
  }
  return { from: 'auto', to: 'zh-CHS', target: 'zh-Hans', targetName: '简体中文' }
}

/** The v3 signature's input shortening rule. */
export function shortenForSign(text) {
  const chars = Array.from(String(text ?? ''))
  if (chars.length <= 20) return chars.join('')
  return chars.slice(0, 10).join('') + String(chars.length) + chars.slice(-10).join('')
}

/**
 * Estimate token usage when the service omits or zeroes its usage message.
 * This is the same fallback formula the translator plugin uses: CJK
 * characters count about 0.9 tokens each and other characters about 1/3.5.
 */
export function estimateTokenUsage(input, output) {
  const estimate = (value) => {
    const text = String(value ?? '')
    const cjk = (text.match(TOKEN_CJK) || []).length
    return Math.max(1, Math.round(cjk * 0.9 + (text.length - cjk) / 3.5))
  }
  return { input: estimate(input), output: estimate(output) }
}

/** SHA-256 signature required by the documented v3 protocol. */
export function signV3(appKey, appSecret, text, salt, curtime) {
  const material = String(appKey) + shortenForSign(text) + String(salt) + String(curtime) + String(appSecret)
  return createHash('sha256').update(material, 'utf8').digest('hex')
}

/** Build the form body for one LLM translation request. */
export function createSignedParams({ appKey, appSecret, text, from, to, model, salt, curtime }) {
  const handleOption = MODEL_OPTIONS[model]
  if (!handleOption) throw new YoudaoError('invalid-model', '不支持的翻译模型')
  if (!appKey || !appSecret) throw new YoudaoError('not-configured', '请先填写应用ID和应用密钥')
  const nonce = salt || randomUUID()
  const seconds = curtime || String(Math.floor(Date.now() / 1000))
  return new URLSearchParams({
    appKey: String(appKey),
    salt: String(nonce),
    signType: 'v3',
    sign: signV3(appKey, appSecret, text, nonce, seconds),
    curtime: String(seconds),
    i: String(text),
    handleOption,
    from,
    to,
    streamType: 'full',
    endMessageEnabled: 'true',
  })
}

function tokenCount(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? Math.round(value) : null
  }
  if (typeof value !== 'string' || value.trim() === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : null
}

/**
 * Read the token usage message.
 *
 * The current endpoint sends `data.summary.inputToken/outputToken` as decimal
 * strings in a separate message. Older gateways sent `eventTokenUsage` with
 * numeric fields in the closing message, so both shapes are accepted.
 */
function readTokenUsage(source) {
  if (source === null || typeof source !== 'object') return null
  const usage = source.summary ?? source.eventTokenUsage ?? source.usage
  if (usage === null || typeof usage !== 'object') return null
  const input = tokenCount(usage.inputToken ?? usage.inputTokens ?? usage.input_tokens)
  const output = tokenCount(usage.outputToken ?? usage.outputTokens ?? usage.output_tokens)
  if (input === null && output === null) return null
  return { input: input ?? 0, output: output ?? 0 }
}

/**
 * Read Youdao's SSE stream and return the complete translation.
 *
 * The service normally sends `event:message` followed by a JSON `data:` line.
 * A few gateway errors arrive as one plain JSON line, so both shapes are read.
 */
export function parseYoudaoResponse(body) {
  const raw = String(body ?? '')
  let finalText = ''
  let incrementalText = ''
  let langType = ''
  let requestId = ''
  let sawMessage = false
  let tokens = null

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith(':') || trimmed.startsWith('event:')) continue
    const payload = trimmed.startsWith('data:') ? trimmed.slice(5).trim() : trimmed
    if (!payload || payload === '[DONE]' || !payload.startsWith('{')) continue
    let message
    try {
      message = JSON.parse(payload)
    } catch {
      continue
    }
    if (message === null || typeof message !== 'object') continue
    sawMessage = true
    if (typeof message.requestId === 'string') requestId = message.requestId
    if (message.successful === false || (message.code !== undefined && String(message.code) !== '0')) {
      throw new YoudaoError(
        message.code === undefined ? 'unknown' : String(message.code),
        typeof message.message === 'string' && message.message ? message.message : '有道翻译失败',
        { requestId },
      )
    }
    const data = message.data !== null && typeof message.data === 'object' ? message.data : null
    const usage = readTokenUsage(data) || readTokenUsage(message)
    if (usage) tokens = usage
    if (!data) continue
    if (typeof data.transFull === 'string') finalText = data.transFull
    if (typeof data.transIncre === 'string') incrementalText += data.transIncre
    if (typeof data.langType === 'string' && data.langType) langType = data.langType
  }

  if (!sawMessage) throw new YoudaoError('invalid-response', '有道返回了无法解析的响应')
  const text = (finalText || incrementalText).trim()
  if (!text) throw new YoudaoError('empty-translation', '有道没有返回译文')
  return { text, langType, requestId, tokens }
}

function abortOn(signals) {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function') {
    return AbortSignal.any(signals)
  }
  const controller = new AbortController()
  const abort = () => controller.abort()
  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort()
      break
    }
    signal.addEventListener('abort', abort, { once: true })
  }
  return controller.signal
}

/**
 * Send one translation request to Youdao and return its final text and metadata.
 * Credentials are used only to sign this request and are never included in the result.
 */
export async function translateWithYoudao({
  text,
  model = 'lite',
  primaryLanguage = 'zh-Hans',
  appKey,
  appSecret,
  fetchImpl = fetch,
  signal,
  timeoutMs = 30000,
}) {
  const raw = String(text ?? '').trim()
  const chars = Array.from(raw)
  const clipped = chars.slice(0, MAX_TEXT_CHARS).join('')
  if (!clipped) throw new YoudaoError('empty', '没有可翻译的文本')
  if (!appKey || !appSecret) throw new YoudaoError('not-configured', '请先填写应用ID和应用密钥')

  const direction = resolveDirection(clipped, primaryLanguage)
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  const combinedSignal = signal ? abortOn([signal, controller.signal]) : controller.signal

  try {
    const params = createSignedParams({
      appKey,
      appSecret,
      text: clipped,
      from: direction.from,
      to: direction.to,
      model,
    })
    let response
    try {
      response = await fetchImpl(YOUDAO_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'text/event-stream',
        },
        body: params.toString(),
        signal: combinedSignal,
      })
    } catch {
      if (timedOut) throw new YoudaoError('timeout', '翻译超时，请稍后重试')
      if (signal?.aborted) throw new YoudaoError('cancelled', '翻译已取消')
      throw new YoudaoError('network', '无法连接有道翻译服务')
    }

    const body = await response.text()
    let parsed
    try {
      parsed = parseYoudaoResponse(body)
    } catch (error) {
      if (!response.ok && error instanceof YoudaoError && (error.code === 'invalid-response' || error.code === 'empty-translation')) {
        throw new YoudaoError(`http-${response.status}`, `有道接口返回 HTTP ${response.status}`)
      }
      if (response.ok || error instanceof YoudaoError) throw error
      throw new YoudaoError(`http-${response.status}`, `有道接口返回 HTTP ${response.status}`)
    }
    if (!response.ok) {
      throw new YoudaoError(`http-${response.status}`, `有道接口返回 HTTP ${response.status}`)
    }

    const reported = parsed.tokens && (parsed.tokens.input > 0 || parsed.tokens.output > 0) ? parsed.tokens : null
    return {
      text: parsed.text,
      langType: parsed.langType,
      requestId: parsed.requestId,
      target: direction.target,
      targetName: direction.targetName,
      from: direction.from,
      to: direction.to,
      model,
      modelName: MODEL_NAMES[model] || model,
      truncated: chars.length > MAX_TEXT_CHARS,
      untranslated: parsed.text.trim() === clipped.trim(),
      tokens: reported || estimateTokenUsage(clipped, parsed.text),
      tokensEstimated: reported === null,
    }
  } finally {
    clearTimeout(timer)
  }
}
