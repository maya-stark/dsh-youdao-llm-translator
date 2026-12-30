import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SECRET_RECORD_KEY, SettingsError, SettingsStore } from '../lib/settings.js'

class MemoryCredentials {
  constructor() {
    this.records = new Map()
  }
  async readRecord(key) {
    return this.records.get(key)
  }
  async modifyRecord(key, mutate) {
    const next = await mutate(this.records.get(key))
    if (next !== undefined) this.records.set(key, next)
    return this.records.get(key)
  }
  async describeRecord(key) {
    return { configured: this.records.has(key), writable: true }
  }
}

async function fixture() {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-youdao-settings-'))
  return {
    directory,
    credentials: new MemoryCredentials(),
    store: new SettingsStore({ credentials: null, filePath: join(directory, 'settings.json') }),
  }
}

test('settings start with Lite, Simplified Chinese, and no credentials', async () => {
  const { directory, credentials, store } = await fixture()
  store.credentials = credentials
  try {
    assert.deepEqual(await store.snapshot(), {
      settings: { model: 'lite', primaryLanguage: 'zh-Hans', appId: '' },
      hasSecret: false,
      configured: false,
      writable: true,
    })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('saving keeps the secret out of settings.json and never returns it', async () => {
  const { directory, credentials, store } = await fixture()
  store.credentials = credentials
  try {
    const snapshot = await store.save({ model: 'pro', primaryLanguage: 'en', appId: ' app-123 ', appSecret: ' top-secret ' })
    assert.deepEqual(snapshot.settings, { model: 'pro', primaryLanguage: 'en', appId: 'app-123' })
    assert.equal(snapshot.hasSecret, true)
    assert.equal(snapshot.configured, true)
    assert.equal(JSON.stringify(snapshot).includes('top-secret'), false)
    assert.equal(await store.readSecret(), 'top-secret')
    assert.deepEqual(credentials.records.get(SECRET_RECORD_KEY), { kind: 'api-key', key: 'top-secret' })

    const file = await readFile(store.filePath, 'utf8')
    assert.equal(file.includes('top-secret'), false)
    assert.deepEqual(JSON.parse(file), { model: 'pro', primaryLanguage: 'en', appId: 'app-123' })
    const mode = (await stat(store.filePath)).mode & 0o777
    assert.equal(mode & 0o077, 0)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('leaving the secret blank keeps an existing one and changing preferences works', async () => {
  const { directory, credentials, store } = await fixture()
  store.credentials = credentials
  try {
    await store.save({ model: 'lite', primaryLanguage: 'zh-Hans', appId: 'app-1', appSecret: 'secret-1' })
    const next = await store.save({ model: 'pro', primaryLanguage: 'zh-Hans', appId: 'app-2', appSecret: '' })
    assert.deepEqual(next.settings, { model: 'pro', primaryLanguage: 'zh-Hans', appId: 'app-2' })
    assert.equal(await store.readSecret(), 'secret-1')
    const replaced = await store.save({ model: 'pro', primaryLanguage: 'en', appId: 'app-2', appSecret: 'secret-2' })
    assert.equal(replaced.hasSecret, true)
    assert.equal(await store.readSecret(), 'secret-2')
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('partial credentials and orphaned app ids are rejected', async () => {
  const { directory, credentials, store } = await fixture()
  store.credentials = credentials
  try {
    await assert.rejects(
      () => store.save({ model: 'lite', primaryLanguage: 'zh-Hans', appId: 'app-only', appSecret: '' }),
      (error) => error instanceof SettingsError && error.code === 'app-secret-required',
    )
    await assert.rejects(
      () => store.save({ model: 'lite', primaryLanguage: 'zh-Hans', appId: '', appSecret: 'secret-only' }),
      (error) => error instanceof SettingsError && error.code === 'app-id-required',
    )
    await store.save({ model: 'lite', primaryLanguage: 'zh-Hans', appId: '', appSecret: '' })
    await store.save({ model: 'lite', primaryLanguage: 'zh-Hans', appId: 'app-1', appSecret: 'secret-1' })
    await assert.rejects(
      () => store.save({ model: 'lite', primaryLanguage: 'zh-Hans', appId: '', appSecret: '' }),
      (error) => error instanceof SettingsError && error.code === 'app-id-required',
    )
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
