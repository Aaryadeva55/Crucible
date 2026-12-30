const STORAGE_KEY = 'crucible_session'

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed.token !== 'string' || !parsed.user) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function setStoredSession(session) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Storage quota or privacy mode failure; session remains in memory for current tab
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage cleanup errors
  }
}

/**
 * Decodes JWT payload solely for client-side UX (checking expiration time).
 * Never used as an authorization or security boundary.
 */
export function decodeTokenPayload(token) {
  if (!token || typeof token !== 'string') return null

  const parts = token.split('.')
  if (parts.length !== 3) return null

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function isTokenExpired(token) {
  const payload = decodeTokenPayload(token)
  if (!payload || typeof payload.exp !== 'number') {
    return true
  }
  return Date.now() >= payload.exp * 1000
}
