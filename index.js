import { SettingsError, SettingsStore, defaultSettingsPath } from './lib/settings.js'
import { MAX_TEXT_CHARS, YoudaoError, resolveDirection, translateWithYoudao } from './lib/youdao.js'
import { createTranslationCache } from './lib/cache.js'

export const name = 'dsh-youdao-llm-translator'

/** The credential record is required; the browser carrier is optional. */
export const inject = ['credentials']

const API_BASE = '/api/youdao-llm-translator'

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

function ok(value) {
  return json({ ok: true, value })
}

function failure(code, message, detail) {
  return json({
    ok: false,
    error: {
      code,
      message,
      ...(detail === undefined ? {} : { detail }),
    },
  })
}

async function readBody(request) {
  try {
    const value = await request.json()
    return value !== null && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

function errorCode(error) {
  if (error instanceof YoudaoError) {
    const code = error.code
    if (code === 'timeout' || code === 'network' || code === 'cancelled' || code === 'empty' || code === 'not-configured' || code === 'invalid-response' || code === 'empty-translation') {
      return code
    }
    return 'youdao-' + code
  }
  return 'translate-failed'
}

export function apply(ctx) {
  const store = new SettingsStore({
    credentials: ctx.credentials,
    filePath: defaultSettingsPath(),
  })
  /** Finished translations survive only in this Host process, like the translator plugin's cache. */
  const cache = createTranslationCache()

  async function getSettings() {
    try {
      return ok(await store.snapshot())
    } catch (error) {
      return failure('settings-error', '读取设置失败：' + (error?.message || String(error)))
    }
  }

  async function saveSettings(request) {
    try {
      const payload = await readBody(request)
      return ok(await store.save(payload))
    } catch (error) {
      if (error instanceof SettingsError) return failure(error.code, error.message)
      return failure('settings-save-failed', '保存设置失败：' + (error?.message || String(error)))
    }
  }

  async function translate(request) {
    const payload = await readBody(request)
    const text = typeof payload.text === 'string' ? payload.text.trim() : ''
    if (!text) return failure('empty', '没有可翻译的文本')

    try {
      const [settings, appSecret] = await Promise.all([store.read(), store.readSecret()])
      if (!settings.appId || !appSecret) {
        return failure('not-configured', '请先在设置中填写应用ID和应用密钥')
      }
      const clipped = Array.from(text).slice(0, MAX_TEXT_CHARS).join('')
      const direction = resolveDirection(clipped, settings.primaryLanguage)
      // Everything that decides the answer is part of the key, so a settings
      // edit misses and comes back to the cache only when it matches again.
      const cacheKey = cache.key([
        'youdao-llm-trans',
        settings.model,
        settings.primaryLanguage,
        direction.from,
        direction.to,
        clipped,
      ])
      // An explicit retry deliberately skips the read; failures are never cached.
      const cached = payload.retry === true ? null : cache.get(cacheKey)
      if (cached) return ok({ ...cached, cached: true })
      const result = await translateWithYoudao({
        text,
        model: settings.model,
        primaryLanguage: settings.primaryLanguage,
        appKey: settings.appId,
        appSecret,
        signal: request.signal,
        timeoutMs: 30000,
      })
      cache.set(cacheKey, result)
      return ok(result)
    } catch (error) {
      const code = errorCode(error)
      if (error instanceof YoudaoError) {
        return failure(code, error.message, {
          ...(error.requestId ? { requestId: error.requestId } : {}),
          ...(error.code ? { youdaoCode: error.code } : {}),
        })
      }
      return failure(code, error?.message || String(error))
    }
  }

  ctx.inject(['connection'], (child) => {
    child.connection.fetch.register({
      path: API_BASE + '/settings',
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: async () => getSettings(),
    })
    child.connection.fetch.register({
      path: API_BASE + '/settings/save',
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async (request) => saveSettings(request),
    })
    child.connection.fetch.register({
      path: API_BASE + '/translate',
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async (request) => translate(request),
    })
  })
}
