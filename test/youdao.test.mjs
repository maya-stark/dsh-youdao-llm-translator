import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  MAX_TEXT_CHARS,
  YoudaoError,
  createSignedParams,
  parseYoudaoResponse,
  resolveDirection,
  shortenForSign,
  signV3,
  translateWithYoudao,
} from '../lib/youdao.js'

test('v3 signature uses the documented short and long input rules', () => {
  const short = '你好'
  const shortExpected = createHash('sha256').update('app-id' + short + 'salt-1' + '1700000000' + 'secret').digest('hex')
  assert.equal(signV3('app-id', 'secret', short, 'salt-1', '1700000000'), shortExpected)

  const long = '1234567890abcdefghij1234567890'
  assert.equal(shortenForSign(long), '1234567890' + String(long.length) + '1234567890')
  assert.equal(shortenForSign('12345678901234567890'), '12345678901234567890')
})

test('direction picks Chinese to English and otherwise the primary language', () => {
  assert.deepEqual(resolveDirection('你好', 'zh-Hans'), { from: 'zh-CHS', to: 'en', target: 'en', targetName: 'English' })
  assert.deepEqual(resolveDirection('Hello', 'zh-Hans'), { from: 'auto', to: 'zh-CHS', target: 'zh-Hans', targetName: '简体中文' })
  assert.deepEqual(resolveDirection('Hello', 'en'), { from: 'auto', to: 'zh-CHS', target: 'zh-Hans', targetName: '简体中文' })
  assert.deepEqual(resolveDirection('Привет', 'en'), { from: 'auto', to: 'en', target: 'en', targetName: 'English' })
  assert.deepEqual(resolveDirection('Привет', 'zh-Hans'), { from: 'auto', to: 'zh-CHS', target: 'zh-Hans', targetName: '简体中文' })
  assert.deepEqual(resolveDirection('こんにちは世界', 'zh-Hans'), { from: 'auto', to: 'zh-CHS', target: 'zh-Hans', targetName: '简体中文' })
  assert.deepEqual(resolveDirection('こんにちは世界', 'en'), { from: 'auto', to: 'en', target: 'en', targetName: 'English' })
  assert.deepEqual(resolveDirection('Hello 你好', 'en'), { from: 'zh-CHS', to: 'en', target: 'en', targetName: 'English' })
})

test('signed form carries the documented fields and model mapping', () => {
  const lite = createSignedParams({
    appKey: 'app', appSecret: 'secret', text: '你好', from: 'zh-CHS', to: 'en', model: 'lite', salt: 'salt', curtime: '100',
  })
  assert.equal(lite.get('appKey'), 'app')
  assert.equal(lite.get('handleOption'), '3')
  assert.equal(lite.get('streamType'), 'full')
  assert.equal(lite.get('endMessageEnabled'), 'true')
  assert.equal(lite.get('from'), 'zh-CHS')
  assert.equal(lite.get('to'), 'en')
  assert.equal(lite.get('sign'), signV3('app', 'secret', '你好', 'salt', '100'))

  const pro = createSignedParams({
    appKey: 'app', appSecret: 'secret', text: '你好', from: 'zh-CHS', to: 'en', model: 'pro', salt: 'salt', curtime: '100',
  })
  assert.equal(pro.get('handleOption'), '0')
})

test('SSE parser reads complete chunks, incremental chunks, and Youdao errors', () => {
  const full = parseYoudaoResponse([
    'event:message',
    'data:{"code":"0","message":"成功","data":{"transFull":"Hel","langType":"en"},"requestId":"req-1","successful":true}',
    '',
    'event:message',
    'data:{"code":"0","message":"成功","data":{"transFull":"Hello","langType":"en"},"requestId":"req-1","successful":true}',
    '',
  ].join('\n'))
  assert.deepEqual(full, { text: 'Hello', langType: 'en', requestId: 'req-1', tokens: null })

  const incremental = parseYoudaoResponse([
    'data:{"code":"0","data":{"transIncre":"Hel"}}',
    'data:{"code":"0","data":{"transIncre":"lo"}}',
    'data:[DONE]',
  ].join('\n'))
  assert.equal(incremental.text, 'Hello')

  assert.throws(
    () => parseYoudaoResponse('data:{"code":"202","message":"签名错误","requestId":"req-2","successful":false}'),
    (error) => error instanceof YoudaoError && error.code === '202' && error.requestId === 'req-2',
  )
  assert.throws(
    () => parseYoudaoResponse('{"code":"108","message":"应用ID无效","successful":false}'),
    (error) => error instanceof YoudaoError && error.code === '108',
  )
  assert.throws(() => parseYoudaoResponse('not a translation'), (error) => error instanceof YoudaoError && error.code === 'invalid-response')
})

test('SSE parser reads the current summary usage message and the legacy event token shape', () => {
  const metered = parseYoudaoResponse([
    'event:message',
    'data:{"code":"0","message":"成功","data":{"transFull":"Hello","langType":"en"},"requestId":"req-5","successful":true}',
    '',
    'event:message',
    'data:{"code":"0","message":"成功","data":{"summary":{"inputToken":"12","outputToken":"5"}},"requestId":"req-5","successful":true}',
    '',
  ].join('\n'))
  assert.equal(metered.text, 'Hello')
  assert.deepEqual(metered.tokens, { input: 12, output: 5 })

  const legacy = parseYoudaoResponse([
    'event:message',
    'data:{"code":"0","data":{"transFull":"Hello","langType":"en"},"requestId":"req-old","successful":true}',
    'event:end',
    'data:{"requestId":"req-old","type":"zh-CHS2en","eventTokenUsage":{"inputToken":5,"outputToken":7,"totalToken":12}}',
  ].join('\n'))
  assert.equal(legacy.text, 'Hello')
  assert.deepEqual(legacy.tokens, { input: 5, output: 7 })
})

test('translation sends a signed Lite request and returns final text with metadata', async () => {
  let request = null
  const result = await translateWithYoudao({
    text: '你好',
    model: 'lite',
    primaryLanguage: 'zh-Hans',
    appKey: 'app',
    appSecret: 'secret',
    fetchImpl: async (url, init) => {
      request = { url, init, body: new URLSearchParams(init.body) }
      return new Response(
        [
          'event:message',
          'data:{"code":"0","message":"成功","data":{"transFull":"Hello","langType":"en"},"requestId":"req-3","successful":true}',
          '',
          'event:message',
          'data:{"code":"0","message":"成功","data":{"summary":{"inputToken":"3","outputToken":"7"}},"requestId":"req-3","successful":true}',
          '',
        ].join('\n'),
        { status: 200, headers: { 'content-type': 'text/event-stream' } },
      )
    },
  })

  assert.equal(request.url, 'https://openapi.youdao.com/proxy/http/llm-trans')
  assert.equal(request.init.method, 'POST')
  assert.equal(request.init.headers['Content-Type'], 'application/x-www-form-urlencoded')
  assert.equal(request.body.get('i'), '你好')
  assert.equal(request.body.get('from'), 'zh-CHS')
  assert.equal(request.body.get('to'), 'en')
  assert.equal(request.body.get('handleOption'), '3')
  assert.equal(request.body.get('streamType'), 'full')
  assert.equal(request.body.get('endMessageEnabled'), 'true')
  assert.equal(request.body.get('appKey'), 'app')
  assert.equal(request.body.get('signType'), 'v3')
  assert.match(request.body.get('sign'), /^[a-f0-9]{64}$/)
  assert.deepEqual(
    { text: result.text, target: result.target, model: result.model, modelName: result.modelName, truncated: result.truncated, untranslated: result.untranslated, tokens: result.tokens, tokensEstimated: result.tokensEstimated },
    { text: 'Hello', target: 'en', model: 'lite', modelName: 'Lite', truncated: false, untranslated: false, tokens: { input: 3, output: 7 }, tokensEstimated: false },
  )
})

test('Pro maps to handleOption 0 and long text is clipped to 5000 characters', async () => {
  let body = null
  const longText = '好'.repeat(MAX_TEXT_CHARS + 2)
  const result = await translateWithYoudao({
    text: longText,
    model: 'pro',
    primaryLanguage: 'zh-Hans',
    appKey: 'app',
    appSecret: 'secret',
    fetchImpl: async (_url, init) => {
      body = new URLSearchParams(init.body)
      return new Response('data:{"code":"0","data":{"transFull":"ok"}}', { status: 200 })
    },
  })
  assert.equal(body.get('handleOption'), '0')
  assert.equal(Array.from(body.get('i')).length, MAX_TEXT_CHARS)
  assert.equal(result.truncated, true)
  assert.equal(result.modelName, 'Pro')
  // This fixture has no usage message, so the result falls back to estimation.
  assert.equal(result.tokensEstimated, true)
  assert.ok(result.tokens.input > 0 && result.tokens.output > 0)
})

test('missing credentials and API failures become explicit errors', async () => {
  await assert.rejects(
    () => translateWithYoudao({ text: '你好', appKey: '', appSecret: '', fetchImpl: async () => new Response('') }),
    (error) => error instanceof YoudaoError && error.code === 'not-configured',
  )
  await assert.rejects(
    () => translateWithYoudao({
      text: '你好', appKey: 'app', appSecret: 'secret',
      fetchImpl: async () => new Response('data:{"code":"110","message":"当前应用ID没有权限访问此服务","requestId":"req-4","successful":false}', { status: 200 }),
    }),
    (error) => error instanceof YoudaoError && error.code === '110' && error.requestId === 'req-4',
  )
  await assert.rejects(
    () => translateWithYoudao({
      text: '你好', appKey: 'app', appSecret: 'secret',
      fetchImpl: async () => new Response('<html>bad gateway</html>', { status: 502 }),
    }),
    (error) => error instanceof YoudaoError && error.code === 'http-502',
  )
})
