window.__ModuleLoader__.load({
  id: 'dsh-youdao-llm-translator',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    const NS = 'dsh-youdao-llm-translator'
    const PACKAGE_NAME = 'dsh-youdao-llm-translator'
    const API_BASE = 'api/youdao-llm-translator'

    const I18N = {
      zh: {
        tooltip: '翻译',
        translating: '翻译中…',
        retry: '重试',
        pin: '固定',
        unpin: '取消固定',
        close: '关闭',
        copied: '已复制',
        copiedSource: '已复制原文',
        sourceHint: '点击复制原文；按住拖动卡片',
        sourceHintPinned: '点击复制原文',
        copyFailed: '复制失败',
        truncated: '原文超过 5000 字，已截取前 5000 字',
        untranslated: '未翻译（译文与原文相同）',
        cached: '已缓存',
        empty: '没有可翻译的文本',
        notConfigured: '请先在有道划词翻译设置中填写应用ID和应用密钥',
        timeout: '翻译超时，请稍后重试',
        network: '无法连接有道翻译服务，请检查网络',
        cancelled: '翻译已取消',
        failed: '翻译失败',
        invalidResponse: '有道返回了无法解析的响应',
        emptyTranslation: '有道没有返回译文',
        error101: '请求参数不完整',
        error108: '应用ID无效',
        error110: '当前应用未开通大模型翻译服务',
        error112: '请求的服务不存在',
        error202: '签名校验失败，请检查应用ID和应用密钥',
        error206: '时间戳无效，请检查系统时间',
        error207: '重复请求被拒绝，请重试',
        error400: '请求参数有误',
        error902000: '有道大模型翻译调用失败',
        errorCode: '错误码',
        settingsIntro: '划选文本后点击悬浮按钮即可翻译，译文由有道大模型翻译 API 提供。',
        model: '翻译模型',
        modelHint: 'Lite 更快，Pro 质量更高。',
        primaryLanguage: '主语言',
        primaryHint: '中文默认译为英文；其他语言默认译为主语言。主语言为 English 时，英文默认译为简体中文。',
        appId: '应用ID',
        appIdPlaceholder: '请输入有道智云应用ID',
        appSecret: '应用密钥',
        appSecretPlaceholder: '已保存，留空则保持不变',
        appSecretNewPlaceholder: '请输入应用密钥',
        secretHint: '应用密钥只保存在本机凭据存储中，不会回显到页面。',
        apiKeyHint: '本接口使用「应用ID + 应用密钥」签名调用，不使用 API Key。',
        save: '保存',
        saving: '保存中…',
        discard: '放弃修改',
        saved: '已保存',
        saveFailed: '保存失败',
        loading: '加载设置中…',
        loadFailed: '读取设置失败',
        reload: '重新加载',
        readOnly: '当前连接不接受写入',
        appIdRequired: '请填写应用ID',
        appSecretRequired: '请填写应用密钥',
        configured: '已配置',
        notConfiguredStatus: '未配置',
        settingsSaved: '设置已保存，下一次翻译立即生效。',
      },
      en: {
        tooltip: 'Translate',
        translating: 'Translating…',
        retry: 'Retry',
        pin: 'Pin',
        unpin: 'Unpin',
        close: 'Close',
        copied: 'Copied',
        copiedSource: 'Source copied',
        sourceHint: 'Click to copy the source; hold and drag to move the card',
        sourceHintPinned: 'Click to copy the source',
        copyFailed: 'Copy failed',
        truncated: 'Text over 5,000 characters was clipped',
        untranslated: 'Not translated (result matches source)',
        cached: 'Cached',
        empty: 'Nothing to translate',
        notConfigured: 'Add and save the App ID and App Secret in Youdao word-selection translation settings first',
        timeout: 'Translation timed out. Try again later.',
        network: 'Could not reach Youdao. Check your network.',
        cancelled: 'Translation cancelled',
        failed: 'Translation failed',
        invalidResponse: 'Youdao returned an unreadable response',
        emptyTranslation: 'Youdao returned no translation',
        error101: 'Required request parameters are missing',
        error108: 'The App ID is invalid',
        error110: 'This app has not enabled large-model translation',
        error112: 'The requested service does not exist',
        error202: 'Signature check failed. Check the App ID and App Secret.',
        error206: 'Invalid timestamp. Check the system clock.',
        error207: 'Duplicate request rejected. Try again.',
        error400: 'The request parameters are invalid',
        error902000: 'Youdao large-model translation failed',
        errorCode: 'Error code',
        settingsIntro: 'Select text and click the floating button to translate it with the Youdao large-model translation API.',
        model: 'Translation model',
        modelHint: 'Lite is faster; Pro is higher quality.',
        primaryLanguage: 'Primary language',
        primaryHint: 'Chinese is translated to English by default; other languages go to the primary language. With English as primary, English goes to Simplified Chinese by default.',
        appId: 'App ID',
        appIdPlaceholder: 'Enter your Youdao App ID',
        appSecret: 'App Secret',
        appSecretPlaceholder: 'Saved — leave blank to keep it',
        appSecretNewPlaceholder: 'Enter your App Secret',
        secretHint: 'The App Secret is stored only in this machine’s credential store and is never shown again.',
        apiKeyHint: 'This API is signed with an App ID and App Secret; it does not use an API Key.',
        save: 'Save',
        saving: 'Saving…',
        discard: 'Discard changes',
        saved: 'Saved',
        saveFailed: 'Save failed',
        loading: 'Loading settings…',
        loadFailed: 'Could not read settings',
        reload: 'Reload',
        readOnly: 'This connection does not accept writes',
        appIdRequired: 'Enter the App ID',
        appSecretRequired: 'Enter the App Secret',
        configured: 'Configured',
        notConfiguredStatus: 'Not configured',
        settingsSaved: 'Settings saved. The next translation uses them immediately.',
      },
    }

    const ERROR_KEYS = {
      empty: 'empty',
      'not-configured': 'notConfigured',
      timeout: 'timeout',
      network: 'network',
      cancelled: 'cancelled',
      'invalid-response': 'invalidResponse',
      'empty-translation': 'emptyTranslation',
      'youdao-101': 'error101',
      'youdao-108': 'error108',
      'youdao-110': 'error110',
      'youdao-112': 'error112',
      'youdao-202': 'error202',
      'youdao-206': 'error206',
      'youdao-207': 'error207',
      'youdao-400': 'error400',
      'youdao-902000': 'error902000',
    }

    const CSS = `
[data-yd-root][data-yd-root] {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 2147483000;
}
[data-yd-root] *, [data-yd-settings] * { box-sizing: border-box; }
[data-yd-btn] {
  position: absolute;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin: 0;
  padding: 0;
  border: 0.5px solid var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
  border-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  cursor: pointer;
  pointer-events: auto;
}
[data-yd-btn]:hover { background: var(--dsw-alias-interactive-bg-hover); }
[data-yd-btn]:focus-visible,
[data-yd-card] button:focus-visible,
[data-yd-settings] button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
[data-yd-card] {
  position: absolute;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  max-height: 60vh;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 10px 30px rgb(0 0 0 / 18%);
  font-size: 14px;
  line-height: 1.55;
}
[data-yd-source] {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 10px 9px 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  user-select: none;
}
[data-yd-source-text] {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.5;
}
[data-yd-actions] { display: inline-flex; flex: none; gap: 2px; }
[data-yd-actions] button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
[data-yd-actions] button:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
[data-yd-body] {
  min-height: 48px;
  padding: 12px 14px;
  overflow: auto;
  cursor: copy;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
[data-yd-body]:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent); }
[data-yd-loading] { display: flex; align-items: center; color: var(--dsw-alias-label-secondary); }
[data-yd-spinner] {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 8px;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: yd-spin 0.8s linear infinite;
}
@keyframes yd-spin { to { transform: rotate(360deg); } }
[data-yd-error] { color: var(--dsw-alias-state-error-primary); }
[data-yd-error-detail] {
  margin-top: 5px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
[data-yd-foot] {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 7px 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 1.4;
}
[data-yd-meta] { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
[data-yd-note] { color: var(--dsw-alias-label-secondary); }
[data-yd-retry] {
  appearance: none;
  margin-left: auto;
  padding: 2px 8px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
[data-yd-retry]:hover { background: var(--dsw-alias-interactive-bg-hover); }
[data-yd-copied] {
  position: absolute;
  right: 12px;
  bottom: 38px;
  padding: 3px 8px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 6px);
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 1.4;
  pointer-events: none;
}
[data-yd-settings] {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 680px;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
}
[data-yd-settings] .yd-intro {
  margin: 0 0 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.6;
}
[data-yd-settings] .yd-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 0;
}
[data-yd-settings] .yd-field + .yd-field { border-top: 0.5px solid var(--dsw-alias-border-l2); }
[data-yd-settings] .yd-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
[data-yd-settings] label {
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
}
[data-yd-settings] input,
[data-yd-settings] select {
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
}
[data-yd-settings] select { padding-right: 28px; }
[data-yd-settings] input:focus-visible,
[data-yd-settings] select:focus-visible {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary));
  box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary));
}
[data-yd-settings] input::placeholder { color: var(--dsw-alias-label-tertiary); }
[data-yd-settings] input:disabled,
[data-yd-settings] select:disabled { opacity: 0.5; }
[data-yd-settings] .yd-hint {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 1.5;
}
[data-yd-settings] .yd-state {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
}
[data-yd-settings] .yd-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-idle-primary);
}
[data-yd-settings] .yd-state[data-on="true"] .yd-dot { background: var(--dsw-alias-state-success-primary); }
[data-yd-settings] .yd-footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
  padding-top: 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
[data-yd-settings] .yd-notice {
  flex: 1 1 180px;
  min-width: 0;
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.5;
  text-align: right;
}
[data-yd-settings] .yd-notice[data-kind="error"] { color: var(--dsw-alias-state-error-primary); }
[data-yd-settings] .yd-notice[data-kind="ok"] { color: var(--dsw-alias-state-success-primary); }
[data-yd-settings] .yd-btn {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
[data-yd-settings] .yd-btn:disabled { cursor: not-allowed; opacity: 0.4; }
[data-yd-settings] .yd-btn-primary {
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}
[data-yd-settings] .yd-btn-outline {
  background: transparent;
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l3);
}
@media (hover: hover) {
  [data-yd-settings] .yd-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
  [data-yd-settings] .yd-btn-outline:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
}
@media (pointer: coarse) {
  [data-yd-settings] input,
  [data-yd-settings] select { height: 40px; font-size: 16px; }
  [data-yd-settings] .yd-btn { height: 40px; }
}
@media (prefers-reduced-motion: reduce) {
  [data-yd-spinner] { animation: none; }
}
`

    function translate(props) {
      if (props && typeof props.t === 'function') return props.t
      return (key) => I18N.zh[key] || key
    }

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value))
    }

    function randomId() {
      try {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
      } catch {}
      return Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2)
    }

    /** Same token display as the translator plugin: 123 tokens, 1.2k tokens. */
    function formatTokens(n) {
      if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
      return String(n)
    }

    async function api(path, options = {}) {
      const headers = { ...(options.headers || {}) }
      if (options.body !== undefined) headers['content-type'] = 'application/json'
      const response = await fetch(API_BASE + path, { ...options, headers })
      const parsed = await response.json().catch(() => null)
      if (!response.ok || !parsed || parsed.ok !== true) {
        const info = parsed && parsed.error ? parsed.error : {}
        const error = new Error(info.message || ('HTTP ' + response.status))
        error.code = info.code || ('http-' + response.status)
        error.detail = info.detail
        throw error
      }
      return parsed.value
    }

    function errorText(t, error) {
      const key = error && ERROR_KEYS[error.code]
      if (key) return t(key)
      if (error && typeof error.code === 'string' && error.code.startsWith('youdao-')) {
        return t('failed') + '（' + t('errorCode') + ' ' + error.code.slice(7) + '）'
      }
      return t('failed')
    }

    function diagnosticText(error) {
      if (!error) return ''
      const parts = []
      if (error.code) parts.push(error.code)
      if (error.detail && error.detail.requestId) parts.push('requestId ' + error.detail.requestId)
      if (error.message) parts.push(String(error.message))
      return parts.join(' · ').slice(0, 260)
    }

    function settingsErrorText(t, error) {
      if (!error) return t('saveFailed')
      if (error.code === 'app-id-required') return t('appIdRequired')
      if (error.code === 'app-secret-required') return t('appSecretRequired')
      return (error.message || t('saveFailed'))
    }

    function insideRoot(root, node) {
      if (!root || !node) return false
      try {
        return root.contains(node)
      } catch {
        return false
      }
    }

    /**
     * Never turn a password or one of this plugin's own settings inputs into
     * translatable text. The selection is sent to Youdao when the button is
     * clicked, so a credential must not reach that path in the first place.
     */
    function isProtectedSelectionNode(node) {
      const element = node && node.nodeType === 3 ? node.parentElement : node
      if (!element || element.nodeType !== 1) return false
      if (element.tagName === 'INPUT' && element.type === 'password') return true
      try {
        return typeof element.closest === 'function' && element.closest('[data-yd-settings]') !== null
      } catch {
        return false
      }
    }

    function inputSelectionRect(el, start, end) {
      const rect = el.getBoundingClientRect()
      const cs = window.getComputedStyle(el)
      try {
        const mirror = document.createElement('div')
        mirror.setAttribute('aria-hidden', 'true')
        mirror.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;box-sizing:border-box;margin:0;border:0;overflow:hidden;'
        mirror.style.font = cs.font
        mirror.style.lineHeight = cs.lineHeight
        mirror.style.letterSpacing = cs.letterSpacing
        mirror.style.whiteSpace = el.tagName === 'INPUT' ? 'pre' : 'pre-wrap'
        mirror.style.overflowWrap = 'break-word'
        mirror.style.wordBreak = cs.wordBreak || 'break-word'
        mirror.style.padding = cs.padding
        mirror.style.width = Math.max(el.clientWidth, 1) + 'px'
        mirror.textContent = el.value.slice(0, end)
        const marker = document.createElement('span')
        marker.textContent = '\u200b'
        mirror.appendChild(marker)
        document.body.appendChild(mirror)
        const markerRect = marker.getBoundingClientRect()
        const mirrorRect = mirror.getBoundingClientRect()
        document.body.removeChild(mirror)
        const left = rect.left + (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.paddingLeft) || 0) + markerRect.left - mirrorRect.left - (el.scrollLeft || 0)
        const top = rect.top + (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.paddingTop) || 0) + markerRect.top - mirrorRect.top - (el.scrollTop || 0)
        const height = Math.max(markerRect.height || parseFloat(cs.lineHeight) || 18, 8)
        if (Number.isFinite(left) && Number.isFinite(top)) {
          return { top, bottom: top + height, left, right: left + Math.max(markerRect.width, 1) }
        }
      } catch {}
      return {
        top: rect.top,
        bottom: rect.top + Math.min(rect.height, 24),
        left: rect.right - 24,
        right: rect.right,
      }
    }

    function rangeAnchorRect(range) {
      let anchor = range.getBoundingClientRect()
      try {
        const caret = document.createRange()
        caret.setStart(range.endContainer, range.endOffset)
        caret.collapse(true)
        const rects = caret.getClientRects()
        const rect = rects.length ? rects[0] : caret.getBoundingClientRect()
        if (rect && (rect.height > 0 || rect.width > 0)) anchor = rect
      } catch {}
      if (!anchor || (anchor.width === 0 && anchor.height === 0)) {
        const rects = range.getClientRects()
        if (rects.length) anchor = rects[rects.length - 1]
      }
      if (!anchor || (anchor.width === 0 && anchor.height === 0)) return null
      return { top: anchor.top, bottom: anchor.bottom, left: anchor.left, right: anchor.right }
    }

    function readSelection(root) {
      const active = document.activeElement
      if (isProtectedSelectionNode(active)) return null
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') && typeof active.selectionStart === 'number' && active.selectionStart !== active.selectionEnd) {
        const start = active.selectionStart
        const end = active.selectionEnd
        const text = active.value.slice(start, end).replace(/\s+/g, ' ').trim()
        if (!text) return null
        const rect = inputSelectionRect(active, start, end)
        return rect ? { text, rect } : null
      }
      const selection = window.getSelection()
      if (!selection || selection.rangeCount === 0) return null
      const range = selection.getRangeAt(0)
      if (range.collapsed) return null
      if (insideRoot(root, range.startContainer) || insideRoot(root, range.endContainer)) return null
      if (isProtectedSelectionNode(range.startContainer) || isProtectedSelectionNode(range.endContainer)) return null
      const text = range.toString().replace(/\s+/g, ' ').trim()
      if (!text) return null
      const rect = rangeAnchorRect(range)
      return rect ? { text, rect } : null
    }

    function makeButton(info) {
      const size = 32
      const left = clamp(info.rect.right - 8 - size, 4, Math.max(4, window.innerWidth - size - 4))
      let top = info.rect.top - size - 6
      if (top < 4) top = info.rect.bottom + 6
      top = clamp(top, 4, Math.max(4, window.innerHeight - size - 4))
      return { left, top, text: info.text, rect: info.rect }
    }

    function fallbackCopy(text) {
      let area = null
      try {
        area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        return document.execCommand('copy') === true
      } catch {
        return false
      } finally {
        if (area && area.parentNode) area.parentNode.removeChild(area)
      }
    }

    function TranslateIcon() {
      return h('svg', { viewBox: '0 0 24 24', width: 16, height: 16, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('path', { d: 'M4 5h8M8 3v2M5.5 5c.6 2.5 2 4.3 4.5 5.5M10.5 5c-.5 2.5-2 4.3-4.5 5.5' }),
        h('path', { d: 'M13 20l4-11 4 11M14.4 16.5h5.2' }),
      )
    }

    function PinIcon(props) {
      return h('svg', { viewBox: '0 0 24 24', width: 13, height: 13, 'aria-hidden': true, fill: props.filled ? 'currentColor' : 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('path', { d: 'M12 17v5' }),
        h('path', { d: 'M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1z' }),
      )
    }

    function CloseIcon() {
      return h('svg', { viewBox: '0 0 24 24', width: 13, height: 13, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('path', { d: 'M18 6 6 18M6 6l12 12' }),
      )
    }

    function SettingsPage(props) {
      const t = translate(props)
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState(null)
      const [snapshot, setSnapshot] = useState(null)
      const [draft, setDraft] = useState(null)
      const [secret, setSecret] = useState('')
      const [saving, setSaving] = useState(false)
      const [notice, setNotice] = useState(null)

      const load = useCallback(async () => {
        setLoading(true)
        setLoadError(null)
        try {
          const next = await api('/settings')
          setSnapshot(next)
          setDraft({ ...next.settings })
          setSecret('')
        } catch (error) {
          setLoadError(error && error.message ? error.message : '')
        } finally {
          setLoading(false)
        }
      }, [])

      useEffect(() => { void load() }, [load])

      if (loading) {
        return h('div', { 'data-yd-settings': '' }, h('p', { className: 'yd-intro' }, t('loading')))
      }
      if (loadError || !snapshot || !draft) {
        return h('div', { 'data-yd-settings': '' },
          h('p', { className: 'yd-notice', 'data-kind': 'error', role: 'status', style: { textAlign: 'left' } }, t('loadFailed') + (loadError ? '：' + loadError : '')),
          h('div', { className: 'yd-footer' },
            h('button', { type: 'button', className: 'yd-btn yd-btn-outline', onClick: () => { void load() } }, t('reload')),
          ),
        )
      }

      const disabled = snapshot.writable === false || saving
      const dirty = draft.model !== snapshot.settings.model
        || draft.primaryLanguage !== snapshot.settings.primaryLanguage
        || draft.appId !== snapshot.settings.appId
        || secret.trim().length > 0

      function update(field, value) {
        setDraft((previous) => ({ ...previous, [field]: value }))
        setNotice(null)
      }

      function discard() {
        setDraft({ ...snapshot.settings })
        setSecret('')
        setNotice(null)
      }

      async function save() {
        if (!dirty || disabled) return
        setSaving(true)
        setNotice(null)
        try {
          const next = await api('/settings/save', {
            method: 'POST',
            body: JSON.stringify({ ...draft, appSecret: secret }),
          })
          setSnapshot(next)
          setDraft({ ...next.settings })
          setSecret('')
          setNotice({ kind: 'ok', text: t('settingsSaved') })
        } catch (error) {
          setNotice({ kind: 'error', text: settingsErrorText(t, error) })
        } finally {
          setSaving(false)
        }
      }

      const secretPlaceholder = snapshot.hasSecret ? t('appSecretPlaceholder') : t('appSecretNewPlaceholder')

      return h('div', { 'data-yd-settings': '' },
        h('p', { className: 'yd-intro' }, t('settingsIntro')),
        h('div', { className: 'yd-field' },
          h('label', { htmlFor: 'yd-model' }, t('model')),
          h('select', { id: 'yd-model', value: draft.model, disabled, onChange: (event) => update('model', event.target.value) },
            h('option', { value: 'lite' }, 'Lite'),
            h('option', { value: 'pro' }, 'Pro'),
          ),
          h('p', { className: 'yd-hint' }, t('modelHint')),
        ),
        h('div', { className: 'yd-field' },
          h('label', { htmlFor: 'yd-primary' }, t('primaryLanguage')),
          h('select', { id: 'yd-primary', value: draft.primaryLanguage, disabled, onChange: (event) => update('primaryLanguage', event.target.value) },
            h('option', { value: 'zh-Hans' }, '简体中文'),
            h('option', { value: 'en' }, 'English'),
          ),
          h('p', { className: 'yd-hint' }, t('primaryHint')),
        ),
        h('div', { className: 'yd-field' },
          h('label', { htmlFor: 'yd-app-id' }, t('appId')),
          h('input', {
            id: 'yd-app-id',
            type: 'text',
            value: draft.appId,
            disabled,
            autoComplete: 'off',
            spellCheck: false,
            placeholder: t('appIdPlaceholder'),
            onChange: (event) => update('appId', event.target.value),
          }),
        ),
        h('div', { className: 'yd-field' },
          h('div', { className: 'yd-field-head' },
            h('label', { htmlFor: 'yd-app-secret' }, t('appSecret')),
            h('span', { className: 'yd-state', 'data-on': snapshot.configured ? 'true' : 'false' },
              h('span', { className: 'yd-dot', 'aria-hidden': true }),
              snapshot.configured ? t('configured') : t('notConfiguredStatus'),
            ),
          ),
          h('input', {
            id: 'yd-app-secret',
            type: 'password',
            value: secret,
            disabled,
            autoComplete: 'new-password',
            placeholder: secretPlaceholder,
            onChange: (event) => { setSecret(event.target.value); setNotice(null) },
          }),
          h('p', { className: 'yd-hint' }, t('secretHint')),
          h('p', { className: 'yd-hint' }, t('apiKeyHint')),
        ),
        h('div', { className: 'yd-footer' },
          h('button', { type: 'button', className: 'yd-btn yd-btn-outline', disabled: !dirty || saving, onClick: discard }, t('discard')),
          h('button', { type: 'button', className: 'yd-btn yd-btn-primary', disabled: !dirty || disabled, onClick: () => { void save() } }, saving ? t('saving') : t('save')),
          snapshot.writable === false
            ? h('p', { className: 'yd-notice', role: 'status' }, t('readOnly'))
            : notice
              ? h('p', { className: 'yd-notice', 'data-kind': notice.kind, role: 'status' }, notice.text)
              : null,
        ),
      )
    }

    function Overlay(props) {
      const t = translate(props)
      const [button, setButton] = useState(null)
      const [cards, setCards] = useState([])
      const [copied, setCopied] = useState(null)

      const rootRef = useRef(null)
      const buttonRef = useRef(null)
      const cardsRef = useRef([])
      const dragRef = useRef(null)
      const suppressedRef = useRef(false)
      const suppressClickRef = useRef(false)
      const hideTimerRef = useRef(null)
      const cardSeqRef = useRef(0)
      const requestSeqRef = useRef(0)

      buttonRef.current = button
      cardsRef.current = cards

      useEffect(() => {
        if (!copied) return
        const timer = setTimeout(() => setCopied(null), 1200)
        return () => clearTimeout(timer)
      }, [copied])

      useEffect(() => {
        const root = rootRef.current
        let mounted = true

        function dismissUnpinned() {
          for (const card of cardsRef.current) {
            if (!card.pinned && card.status === 'loading' && typeof card.abort === 'function') {
              try { card.abort() } catch {}
            }
          }
          setCards((previous) => previous.filter((card) => card.pinned))
        }

        function updateButton() {
          if (suppressedRef.current || !mounted) return
          const info = readSelection(root)
          if (!info) {
            setButton(null)
            return
          }
          setButton(makeButton(info))
        }

        function onMouseDown(event) {
          if (insideRoot(root, event.target)) return
          setButton(null)
        }

        function onMouseMove(event) {
          const drag = dragRef.current
          if (!drag) return
          if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 4) {
            drag.moved = true
          }
          setCards((previous) => previous.map((card) => {
            if (card.key !== drag.key) return card
            const width = card.width || 320
            const left = clamp(drag.left + event.clientX - drag.startX, 8, Math.max(8, window.innerWidth - width - 8))
            const top = clamp(drag.top + event.clientY - drag.startY, 8, Math.max(8, window.innerHeight - 48))
            return { ...card, left, top, dragged: true }
          }))
        }

        function onMouseUp(event) {
          if (dragRef.current) {
            const moved = dragRef.current.moved
            dragRef.current = null
            if (moved) {
              suppressClickRef.current = true
              setTimeout(() => { suppressClickRef.current = false }, 0)
            }
            return
          }
          if (insideRoot(root, event.target)) return
          suppressedRef.current = false
          dismissUnpinned()
          updateButton()
        }

        function onPointerDown(event) {
          if (event.pointerType === 'mouse') return
          if (!insideRoot(root, event.target)) setButton(null)
        }

        function onPointerUp(event) {
          if (event.pointerType === 'mouse' || dragRef.current) return
          if (insideRoot(root, event.target)) return
          suppressedRef.current = false
          setTimeout(() => {
            if (!mounted) return
            dismissUnpinned()
            updateButton()
          }, 0)
        }

        function onSelectionChange() {
          const active = document.activeElement
          if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
            if (typeof active.selectionStart === 'number' && active.selectionStart !== active.selectionEnd) return
          }
          const selection = window.getSelection()
          if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
            hideTimerRef.current = setTimeout(() => {
              if (!mounted) return
              setButton(null)
            }, 200)
            return
          }
          if (hideTimerRef.current) {
            clearTimeout(hideTimerRef.current)
            hideTimerRef.current = null
          }
          if (insideRoot(root, selection.getRangeAt(0).startContainer) || insideRoot(root, selection.getRangeAt(0).endContainer)) {
            setButton(null)
          }
        }

        function onScroll(event) {
          if (insideRoot(root, event.target) || suppressedRef.current) return
          const current = buttonRef.current
          if (!current) return
          const info = readSelection(root)
          if (!info || info.text !== current.text) {
            setButton(null)
            return
          }
          const rect = info.rect
          if (rect.bottom < -20 || rect.top > window.innerHeight + 20 || rect.right < -20 || rect.left > window.innerWidth + 20) {
            setButton(null)
            return
          }
          setButton(makeButton(info))
        }

        function onResize() {
          dismissUnpinned()
          setButton(null)
        }

        function onKeyDown(event) {
          if (event.key !== 'Escape') return
          suppressedRef.current = false
          dismissUnpinned()
          setButton(null)
        }

        document.addEventListener('mousedown', onMouseDown)
        document.addEventListener('mousemove', onMouseMove)
        document.addEventListener('mouseup', onMouseUp)
        document.addEventListener('pointerdown', onPointerDown)
        document.addEventListener('pointerup', onPointerUp)
        document.addEventListener('selectionchange', onSelectionChange)
        document.addEventListener('scroll', onScroll, true)
        document.addEventListener('keydown', onKeyDown)
        window.addEventListener('resize', onResize)

        return () => {
          mounted = false
          if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
          for (const card of cardsRef.current) {
            if (card.status === 'loading' && typeof card.abort === 'function') {
              try { card.abort() } catch {}
            }
          }
          document.removeEventListener('mousedown', onMouseDown)
          document.removeEventListener('mousemove', onMouseMove)
          document.removeEventListener('mouseup', onMouseUp)
          document.removeEventListener('pointerdown', onPointerDown)
          document.removeEventListener('pointerup', onPointerUp)
          document.removeEventListener('selectionchange', onSelectionChange)
          document.removeEventListener('scroll', onScroll, true)
          document.removeEventListener('keydown', onKeyDown)
          window.removeEventListener('resize', onResize)
        }
      }, [])

      useEffect(() => {
        const active = cards.find((card) => !card.pinned && card.anchor && !card.dragged)
        if (!active) return
        const element = rootRef.current && rootRef.current.querySelector('[data-yd-card="' + active.key + '"]')
        if (!element) return
        const height = element.offsetHeight
        let top = active.anchor.bottom + 10
        if (top + height > window.innerHeight - 8) top = active.anchor.top - height - 10
        top = clamp(top, 8, Math.max(8, window.innerHeight - height - 8))
        if (Math.abs(top - active.top) > 2) {
          setCards((previous) => previous.map((card) => (card.key === active.key && !card.dragged ? { ...card, top } : card)))
        }
      }, [cards])

      function patchCard(key, patch) {
        setCards((previous) => previous.map((card) => (card.key === key ? { ...card, ...patch } : card)))
      }

      function translateCard(key, text, retry = false) {
        const reqId = ++requestSeqRef.current
        const runId = randomId()
        const controller = typeof AbortController === 'function' ? new AbortController() : null
        patchCard(key, {
          status: 'loading',
          error: null,
          errorDetail: null,
          reqId,
          runId,
          abort: controller ? () => controller.abort() : null,
        })
        api('/translate', {
          method: 'POST',
          body: JSON.stringify({ text, runId, ...(retry ? { retry: true } : {}) }),
          ...(controller ? { signal: controller.signal } : {}),
        }).then((value) => {
          const current = cardsRef.current.find((card) => card.key === key)
          if (!current || current.reqId !== reqId) return
          patchCard(key, { status: 'done', result: value, error: null, errorDetail: null })
        }).catch((error) => {
          const current = cardsRef.current.find((card) => card.key === key)
          if (!current || current.reqId !== reqId) return
          if (error && (error.name === 'AbortError' || error.code === 'cancelled')) return
          patchCard(key, { status: 'error', error: errorText(t, error), errorDetail: diagnosticText(error) })
        })
      }

      function openCard() {
        const currentButton = buttonRef.current
        if (!currentButton) return
        suppressedRef.current = true
        setButton(null)
        for (const card of cardsRef.current) {
          if (!card.pinned && card.status === 'loading' && typeof card.abort === 'function') {
            try { card.abort() } catch {}
          }
        }
        const width = 320
        const estimatedHeight = 180
        let top = currentButton.rect.bottom + 10
        if (top + estimatedHeight > window.innerHeight - 8) top = currentButton.rect.top - estimatedHeight - 10
        top = clamp(top, 8, Math.max(8, window.innerHeight - estimatedHeight - 8))
        const left = clamp(currentButton.rect.left, 8, Math.max(8, window.innerWidth - width - 8))
        const key = ++cardSeqRef.current
        const card = {
          key,
          left,
          top,
          width,
          text: currentButton.text,
          status: 'loading',
          result: null,
          error: null,
          errorDetail: null,
          reqId: 0,
          runId: null,
          abort: null,
          anchor: currentButton.rect,
          pinned: false,
          dragged: false,
        }
        setCards((previous) => [...previous.filter((item) => item.pinned), card])
        translateCard(key, currentButton.text)
      }

      function closeCard(key) {
        const current = cardsRef.current.find((card) => card.key === key)
        if (current && current.status === 'loading' && typeof current.abort === 'function') {
          try { current.abort() } catch {}
        }
        setCards((previous) => previous.filter((card) => card.key !== key))
        suppressedRef.current = false
        setTimeout(() => {
          const info = readSelection(rootRef.current)
          if (info) setButton(makeButton(info))
        }, 0)
      }

      function togglePin(key) {
        setCards((previous) => previous.map((card) => (card.key === key ? { ...card, pinned: !card.pinned } : card)))
      }

      function startDrag(event, key) {
        if (event.button !== 0) return
        const current = cardsRef.current.find((card) => card.key === key)
        if (!current || current.pinned) return
        event.preventDefault()
        suppressClickRef.current = false
        dragRef.current = {
          key,
          startX: event.clientX,
          startY: event.clientY,
          left: current.left,
          top: current.top,
          moved: false,
        }
      }

      async function copy(card, which) {
        const text = which === 'source' ? card.text : ((card.result && card.result.text) || card.error || '')
        if (!text) return
        let copiedOk = false
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            try {
              await navigator.clipboard.writeText(text)
              copiedOk = true
            } catch {
              copiedOk = fallbackCopy(text)
            }
          } else {
            copiedOk = fallbackCopy(text)
          }
        } catch {
          copiedOk = fallbackCopy(text)
        }
        setCopied({ key: card.key, which, failed: !copiedOk })
      }

      function renderCard(card) {
        const pinned = card.pinned === true
        let meta = ''
        if (card.result) {
          const metaParts = [
            card.result.targetName || card.result.target || '',
            card.result.modelName || card.result.model || '',
          ]
          if (card.result.tokens) {
            const total = (Number(card.result.tokens.input) || 0) + (Number(card.result.tokens.output) || 0)
            if (total > 0) metaParts.push(formatTokens(total) + ' tokens')
          }
          meta = metaParts.filter(Boolean).join(' · ')
        }
        const body = []
        if (card.status === 'loading') {
          body.push(h('div', { key: 'loading', 'data-yd-loading': '' }, h('span', { 'data-yd-spinner': '', 'aria-hidden': true }), t('translating')))
        } else if (card.status === 'error') {
          body.push(h('div', { key: 'error' },
            h('div', { 'data-yd-error': '' }, card.error || t('failed')),
            card.errorDetail ? h('div', { 'data-yd-error-detail': '' }, card.errorDetail) : null,
          ))
        } else if (card.result) {
          body.push(h('div', { key: 'result', 'data-yd-result': '' }, card.result.text))
        }
        const foot = []
        if (meta) foot.push(h('span', { key: 'meta', 'data-yd-meta': '' }, meta))
        if (card.result && card.result.truncated) foot.push(h('span', { key: 'trunc', 'data-yd-note': '' }, t('truncated')))
        if (card.result && card.result.untranslated) foot.push(h('span', { key: 'untranslated', 'data-yd-note': '' }, t('untranslated')))
        if (card.result && card.result.cached) foot.push(h('span', { key: 'cached', 'data-yd-note': '', 'data-yd-cached': '' }, t('cached')))
        if (card.status === 'error') {
          foot.push(h('button', {
            key: 'retry',
            type: 'button',
            'data-yd-retry': '',
            onClick: (event) => { event.stopPropagation(); translateCard(card.key, card.text, true) },
          }, t('retry')))
        }
        return h('div', {
          key: card.key,
          'data-yd-card': String(card.key),
          'data-yd-pinned': pinned ? '' : undefined,
          style: { left: card.left + 'px', top: card.top + 'px', width: card.width + 'px' },
        },
          h('div', {
            'data-yd-source': '',
            title: pinned ? t('sourceHintPinned') : t('sourceHint'),
            onMouseDown: (event) => startDrag(event, card.key),
            onClick: () => { if (!suppressClickRef.current) void copy(card, 'source') },
            style: { cursor: pinned ? 'pointer' : 'grab' },
          },
            h('span', { 'data-yd-source-text': '' }, card.text),
            h('div', { 'data-yd-actions': '' },
              h('button', {
                type: 'button',
                title: pinned ? t('unpin') : t('pin'),
                'aria-label': pinned ? t('unpin') : t('pin'),
                'aria-pressed': pinned,
                onMouseDown: (event) => event.stopPropagation(),
                onClick: (event) => { event.stopPropagation(); togglePin(card.key) },
              }, h(PinIcon, { filled: pinned })),
              h('button', {
                type: 'button',
                title: t('close'),
                'aria-label': t('close'),
                onMouseDown: (event) => event.stopPropagation(),
                onClick: (event) => { event.stopPropagation(); closeCard(card.key) },
              }, h(CloseIcon)),
            ),
          ),
          h('div', { 'data-yd-body': '', onClick: () => { void copy(card, 'result') } }, ...body),
          h('div', { 'data-yd-foot': '' }, ...foot),
          copied && copied.key === card.key
            ? h('div', { key: 'copied', 'data-yd-copied': '' }, copied.failed ? t('copyFailed') : (copied.which === 'source' ? t('copiedSource') : t('copied')))
            : null,
        )
      }

      return h('div', {
        'data-yd-root': '',
        style: { pointerEvents: 'none' },
        ref: (element) => { rootRef.current = element },
      },
        button ? h('button', {
          key: 'translate-button',
          type: 'button',
          'data-yd-btn': '',
          style: { left: button.left + 'px', top: button.top + 'px' },
          title: t('tooltip'),
          'aria-label': t('tooltip'),
          onMouseDown: (event) => event.preventDefault(),
          onClick: openCard,
        }, h(TranslateIcon)) : null,
        ...cards.map(renderCard),
      )
    }

    function apply(ctx) {
      const style = document.createElement('style')
      style.setAttribute('data-yd-style', '')
      style.textContent = CSS
      document.head.appendChild(style)
      ctx.effect(() => () => style.remove(), 'dsh-youdao-llm-translator: styles')

      const slots = ctx.slots
      if (!slots) return
      ctx.effect(() => ctx.locale.register(NS, I18N), 'dsh-youdao-llm-translator: dictionaries')
      slots.inject('shell.overlay', () => slots.register({
        name: 'shell.overlay',
        id: 'youdao-llm-translator-overlay',
        locale: NS,
      }, Overlay))
      slots.inject('plugins.bundle.config', () => slots.register({
        name: 'plugins.bundle.config',
        key: PACKAGE_NAME,
        locale: NS,
      }, SettingsPage))
    }

    return { inject: ['slots', 'locale'], apply }
  },
})
