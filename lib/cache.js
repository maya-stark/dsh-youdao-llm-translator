/**
 * Temporary in-memory cache for finished translations.
 *
 * The same scheme as @tuweizhi/dsh-translator: a Map keyed by everything that
 * determined the answer, a 10-minute TTL, at most 200 entries, and LRU
 * eviction. A hit is re-inserted so it becomes the most recently used key.
 * Nothing is persisted and a plugin reload starts with an empty cache.
 */
export const CACHE_TTL_MS = 10 * 60 * 1000
export const CACHE_MAX_ENTRIES = 200

export function createTranslationCache({
  ttlMs = CACHE_TTL_MS,
  maxEntries = CACHE_MAX_ENTRIES,
  now = () => Date.now(),
} = {}) {
  const cache = new Map()

  return {
    /** One cache key from the parts that decide one answer. */
    key(parts) {
      return JSON.stringify(parts)
    },

    /** The cached answer for a key, or null when absent or expired. */
    get(key) {
      const hit = cache.get(key)
      if (hit === undefined) return null
      if (hit.expires <= now()) {
        cache.delete(key)
        return null
      }
      cache.delete(key)
      cache.set(key, hit)
      return hit.value
    },

    set(key, value) {
      cache.set(key, { value, expires: now() + ttlMs })
      while (cache.size > maxEntries) {
        cache.delete(cache.keys().next().value)
      }
    },

    get size() {
      return cache.size
    },

    clear() {
      cache.clear()
    },
  }
}
