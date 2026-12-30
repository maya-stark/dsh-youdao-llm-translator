import test from 'node:test'
import assert from 'node:assert/strict'
import { translateWithYoudao } from '../lib/youdao.js'

const enabled = process.env.YOUDAO_LIVE_TEST === '1'
const appKey = process.env.YOUDAO_APP_ID || ''
const appSecret = process.env.YOUDAO_APP_SECRET || ''

test('live: 你好 → English through the documented Youdao LLM translation API', { skip: !enabled || !appKey || !appSecret }, async () => {
  const result = await translateWithYoudao({
    text: '你好',
    model: 'lite',
    primaryLanguage: 'zh-Hans',
    appKey,
    appSecret,
    timeoutMs: 40000,
  })
  assert.ok(result.text.length > 0)
  assert.equal(result.target, 'en')
  assert.equal(result.model, 'lite')
  assert.match(result.text, /hello|hi/i)
  assert.ok(result.tokens.input > 0 && result.tokens.output > 0)
  assert.equal(result.tokensEstimated, false)
  console.log('LIVE_RESULT', JSON.stringify({ text: result.text, target: result.target, model: result.model, tokens: result.tokens, tokensEstimated: result.tokensEstimated, requestId: result.requestId }))
})
