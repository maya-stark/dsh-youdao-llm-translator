import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { DEFAULT_SETTINGS, normalizeSettings } from './youdao.js'

/** Credential record owned by this plugin. Only the application secret is stored here. */
export const SECRET_RECORD_KEY = 'dsh-youdao-llm-translator/app-secret'

export class SettingsError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'SettingsError'
    this.code = code
  }
}

/** Resolve a per-profile data directory under DSH_HOME, not the profile itself. */
export function defaultSettingsPath(env = process.env) {
  const home = env.DSH_HOME || join(homedir(), '.dsh')
  const profile = String(env.DSH_PROFILE || 'desktop').replace(/[^A-Za-z0-9._-]/g, '_') || 'default'
  return join(home, 'dsh-youdao-llm-translator', profile, 'settings.json')
}

/** Read and write non-secret preferences; keep the secret in DSH's credential store. */
export class SettingsStore {
  constructor({ credentials, filePath = defaultSettingsPath() }) {
    this.credentials = credentials
    this.filePath = filePath
  }

  async read() {
    try {
      const raw = await readFile(this.filePath, 'utf8')
      return normalizeSettings(JSON.parse(raw))
    } catch (error) {
      if (error && error.code === 'ENOENT') return { ...DEFAULT_SETTINGS }
      if (error instanceof SyntaxError) return { ...DEFAULT_SETTINGS }
      throw error
    }
  }

  async write(settings) {
    const normalized = normalizeSettings(settings)
    await mkdir(dirname(this.filePath), { recursive: true, mode: 0o700 })
    const temporary = `${this.filePath}.${process.pid}.${randomUUID()}.tmp`
    await writeFile(temporary, JSON.stringify(normalized, null, 2) + '\n', { encoding: 'utf8', mode: 0o600, flag: 'wx' })
    try {
      await rename(temporary, this.filePath)
    } catch (error) {
      await writeFile(temporary, '', { flag: 'a' }).catch(() => {})
      throw error
    }
  }

  async readSecret() {
    const record = await this.credentials.readRecord(SECRET_RECORD_KEY)
    if (record && record.kind === 'api-key' && typeof record.key === 'string' && record.key.length > 0) {
      return record.key
    }
    return ''
  }

  async writeSecret(secret) {
    await this.credentials.modifyRecord(SECRET_RECORD_KEY, async () => ({
      kind: 'api-key',
      key: secret,
    }))
  }

  async writable() {
    if (typeof this.credentials.describeRecord !== 'function') return true
    try {
      const info = await this.credentials.describeRecord(SECRET_RECORD_KEY)
      return info?.writable !== false
    } catch {
      return true
    }
  }

  async snapshot() {
    const [settings, secret, writable] = await Promise.all([this.read(), this.readSecret(), this.writable()])
    return {
      settings: {
        model: settings.model,
        primaryLanguage: settings.primaryLanguage,
        appId: settings.appId,
      },
      hasSecret: secret.length > 0,
      configured: Boolean(settings.appId && secret),
      writable,
    }
  }

  async save(input) {
    const payload = input !== null && typeof input === 'object' ? input : {}
    const model = payload.model === 'pro' ? 'pro' : 'lite'
    const primaryLanguage = payload.primaryLanguage === 'en' ? 'en' : 'zh-Hans'
    const appId = typeof payload.appId === 'string' ? payload.appId.trim() : ''
    const newSecret = typeof payload.appSecret === 'string' ? payload.appSecret.trim() : ''
    const existingSecret = await this.readSecret()

    if (newSecret && !appId) throw new SettingsError('app-id-required', '请填写应用ID')
    if (!newSecret && !existingSecret && appId) throw new SettingsError('app-secret-required', '请填写应用密钥')
    if (!newSecret && existingSecret && !appId) throw new SettingsError('app-id-required', '请填写应用ID')

    if (newSecret) await this.writeSecret(newSecret)
    await this.write({ model, primaryLanguage, appId })
    return this.snapshot()
  }
}
