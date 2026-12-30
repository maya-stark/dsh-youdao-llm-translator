import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CACHE_MAX_ENTRIES, CACHE_TTL_MS, createTranslationCache } from '../lib/cache.js'
import { apply } from '../index.js'
import { SECRET_RECORD_KEY, defaultSettingsPath } from '../lib/settings.js'

function sse(text, input = '3', output = '4') {
  return [
    'event:message',
    `data:${JSON.stringify({ code: '0', message: '成功', data: { transFull: text, langType: 'en' }, requestId: 'req-test', successful: true })}`,
    '',
    'event:message',
    `data:${JSON.stringify({ code: '0', message: '成功', data: { summary: { inputToken: input, outputToken: output } }, requestId: 'req-test', successful: true })}`,
    '',
  ].join('\n')
}

test('temporary cache keeps the translator TTL and expires entries after ten minutes', () => {
  assert.equal(CACHE_TTL_MS, 10 * 60 * 1000)
  let now = 1_000
  const cache = createTranslationCache({ now: () => now })
  cache.set('key', { text: '你好' })
  assert.deepEqual(cache.get('key'), { text: '你好' })
  now += CACHE_TTL_MS - 1
  assert.deepEqual(cache.get('key'), { text: '你好' })
  now += 1
  assert.equal(cache.get('key'), null)
  assert.equal(cache.size, 0)
})

test('cache keeps at most 200 entries and evicts the least recently used one', () => {
  assert.equal(CACHE_MAX_ENTRIES, 200)
  const cache = createTranslationCache()
  for (let i = 0; i < CACHE_MAX_ENTRIES; i++) cache.set('k' + i, i)
  assert.equal(cache.get('k0'), 0)
  cache.set('k-overflow', CACHE_MAX_ENTRIES)
  assert.equal(cache.size, CACHE_MAX_ENTRIES)
  assert.equal(cache.get('k0'), 0)
  assert.equal(cache.get('k1'), null)
  assert.equal(cache.get('k-overflow'), CACHE_MAX_ENTRIES)
})

test('cache keys distinguish every part that determines an answer', () => {
  const cache = createTranslationCache()
  assert.notEqual(
    cache.key(['youdao-llm-trans', 'lite', 'zh-Hans', 'auto', 'zh-CHS', 'Hello']),
    cache.key(['youdao-llm-trans', 'pro', 'zh-Hans', 'auto', 'zh-CHS', 'Hello']),
  )
})

test('Host translates once, serves the cached answer, and bypasses the cache on an explicit retry or settings change', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-youdao-cache-'))
  const previousHome = process.env.DSH_HOME
  const previousProfile = process.env.DSH_PROFILE
  const originalFetch = globalThis.fetch
  const routes = new Map()
  const bodies = []
  process.env.DSH_HOME = directory
  process.env.DSH_PROFILE = 'test'

  const credentials = {
    async readRecord(key) {
      return key === SECRET_RECORD_KEY ? { kind: 'api-key', key: 'secret' } : undefined
    },
    async describeRecord() {
      return { configured: true, writable: true }
    },
  }
  const ctx = {
    credentials,
    inject(_deps, callback) {
      callback({
        connection: {
          fetch: {
            register(route) {
              routes.set(route.path, route.fetch)
            },
          },
        },
      })
    },
  }
  let translate
  const settingsFile = defaultSettingsPath()
  const saveSettings = (settings) => writeFile(settingsFile, JSON.stringify(settings))
  const call = async (body) => {
    const response = await translate(new Request('http://localhost/api/youdao-llm-translator/translate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }))
    return response.json()
  }

  try {
    await mkdir(join(directory, 'dsh-youdao-llm-translator', 'test'), { recursive: true })
    await saveSettings({ model: 'lite', primaryLanguage: 'zh-Hans', appId: 'app' })
    globalThis.fetch = async (_url, init) => {
      bodies.push(new URLSearchParams(init.body))
      return new Response(sse('Hello'), { status: 200, headers: { 'content-type': 'text/event-stream' } })
    }
    apply(ctx)
    translate = routes.get('/api/youdao-llm-translator/translate')

    const first = await call({ text: '你好' })
    assert.equal(first.ok, true)
    assert.equal(first.value.text, 'Hello')
    assert.deepEqual(first.value.tokens, { input: 3, output: 4 })
    assert.equal(first.value.tokensEstimated, false)
    assert.equal(first.value.cached, undefined)
    assert.equal(bodies.length, 1)

    const second = await call({ text: '你好' })
    assert.equal(second.value.cached, true)
    assert.equal(second.value.text, 'Hello')
    assert.deepEqual(second.value.tokens, { input: 3, output: 4 })
    assert.equal(bodies.length, 1)

    const retried = await call({ text: '你好', retry: true })
    assert.equal(retried.value.cached, undefined)
    assert.equal(bodies.length, 2)

    const cachedAgain = await call({ text: '你好' })
    assert.equal(cachedAgain.value.cached, true)
    assert.equal(bodies.length, 2)

    // A different model is a different answer: the same text must miss.
    await saveSettings({ model: 'pro', primaryLanguage: 'zh-Hans', appId: 'app' })
    const pro = await call({ text: '你好' })
    assert.equal(pro.value.cached, undefined)
    assert.equal(pro.value.model, 'pro')
    assert.equal(bodies.length, 3)
    assert.equal(bodies[2].get('handleOption'), '0')

    // Switching back to Lite finds the earlier Lite entry without another call.
    await saveSettings({ model: 'lite', primaryLanguage: 'zh-Hans', appId: 'app' })
    const liteAgain = await call({ text: '你好' })
    assert.equal(liteAgain.value.cached, true)
    assert.equal(bodies.length, 3)
  } finally {
    globalThis.fetch = originalFetch
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    if (previousProfile === undefined) delete process.env.DSH_PROFILE
    else process.env.DSH_PROFILE = previousProfile
    await rm(directory, { recursive: true, force: true })
  }
})

test('failed translations are never cached', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-youdao-cache-errors-'))
  const previousHome = process.env.DSH_HOME
  const previousProfile = process.env.DSH_PROFILE
  const originalFetch = globalThis.fetch
  let translate
  const routes = new Map()
  let calls = 0
  let fail = true
  process.env.DSH_HOME = directory
  process.env.DSH_PROFILE = 'test'
  const ctx = {
    credentials: {
      async readRecord() {
        return { kind: 'api-key', key: 'secret' }
      },
    },
    inject(_deps, callback) {
      callback({ connection: { fetch: { register(route) { routes.set(route.path, route.fetch) } } } })
    },
  }
  const call = async () => {
    const response = await translate(new Request('http://localhost/api/youdao-llm-translator/translate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: '你好' }),
    }))
    return response.json()
  }
  try {
    await mkdir(join(directory, 'dsh-youdao-llm-translator', 'test'), { recursive: true })
    await writeFile(defaultSettingsPath(), JSON.stringify({ model: 'lite', primaryLanguage: 'zh-Hans', appId: 'app' }))
    globalThis.fetch = async () => {
      calls++
      return fail
        ? new Response('data:{"code":"110","message":"当前应用ID没有权限访问此服务","requestId":"req-err","successful":false}', { status: 200 })
        : new Response(sse('Hello'), { status: 200 })
    }
    apply(ctx)
    translate = routes.get('/api/youdao-llm-translator/translate')

    const failed = await call()
    assert.equal(failed.ok, false)
    assert.equal(failed.error.code, 'youdao-110')
    assert.equal(calls, 1)

    fail = false
    const ok = await call()
    assert.equal(ok.ok, true)
    assert.equal(ok.value.cached, undefined)
    assert.equal(calls, 2)

    const cached = await call()
    assert.equal(cached.value.cached, true)
    assert.equal(calls, 2)
  } finally {
    globalThis.fetch = originalFetch
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    if (previousProfile === undefined) delete process.env.DSH_PROFILE
    else process.env.DSH_PROFILE = previousProfile
    await rm(directory, { recursive: true, force: true })
  }
})
