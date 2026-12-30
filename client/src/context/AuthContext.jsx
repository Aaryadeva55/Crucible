import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { authService, registerUnauthorizedHandler } from '../services'
import {
  clearStoredSession,
  decodeTokenPayload,
  getStoredSession,
  isTokenExpired,
  setStoredSession,
} from '../utils/token'

export const AuthContext = createContext(null)

function readInitialSession() {
  const stored = getStoredSession()
  if (!stored) return { session: null, expired: false }
  if (isTokenExpired(stored.token)) {
    clearStoredSession()
    return { session: null, expired: true }
  }
  return { session: stored, expired: false }
}

export function AuthProvider({ children }) {
  const [initial] = useState(readInitialSession)
  const [session, setSession] = useState(initial.session)
  const [authNotice, setAuthNotice] = useState(
    initial.expired ? 'Your session expired. Please log in again.' : '',
  )
  const expiryTimerRef = useRef(null)

  const clearTimer = useCallback(() => {
    if (expiryTimerRef.current) {
      clearTimeout(expiryTimerRef.current)
      expiryTimerRef.current = null
    }
  }, [])

  const clearSession = useCallback(
    (notice = '') => {
      clearTimer()
      clearStoredSession()
      setSession(null)
      if (notice) {
        setAuthNotice(notice)
      }
    },
    [clearTimer],
  )

  const clearAuthNotice = useCallback(() => {
    setAuthNotice('')
  }, [])

  const persistSession = useCallback((authResponse) => {
    const nextSession = {
      token: authResponse.token,
      user: {
        id: authResponse.id,
        username: authResponse.username,
        email: authResponse.email,
        role: authResponse.role || 'user',
      },
    }
    setStoredSession(nextSession)
    setSession(nextSession)
    setAuthNotice('')
    return nextSession
  }, [])

  const login = useCallback(
    async ({ username, password }) => {
      const data = await authService.login({ username, password })
      return persistSession(data)
    },
    [persistSession],
  )

  const register = useCallback(
    async ({ username, email, password }) => {
      const createdUser = await authService.register({ username, email, password })
      try {
        const nextSession = await login({ username: createdUser.username, password })
        return { user: nextSession.user, autoLoggedIn: true }
      } catch {
        return { user: createdUser, autoLoggedIn: false }
      }
    },
    [login],
  )

  const logout = useCallback(() => {
    clearSession('')
    setAuthNotice('')
  }, [clearSession])

  // Listen for 401 responses on authenticated API calls
  useEffect(() => {
    return registerUnauthorizedHandler(() => {
      clearSession('Your session expired or is no longer valid. Please log in again.')
    })
  }, [clearSession])

  // Schedule client-side expiration cleanup based on JWT exp (UX only)
  useEffect(() => {
    clearTimer()
    if (!session?.token) return undefined

    const payload = decodeTokenPayload(session.token)
    if (!payload || typeof payload.exp !== 'number') {
      clearSession('Your session is invalid. Please log in again.')
      return undefined
    }

    const msUntilExpiry = payload.exp * 1000 - Date.now()
    if (msUntilExpiry <= 0) {
      clearSession('Your session expired. Please log in again.')
      return undefined
    }

    // Clamp timeout to max 32-bit signed int delay (~24.8 days)
    const safeDelay = Math.min(msUntilExpiry, 2147483647)
    expiryTimerRef.current = setTimeout(() => {
      clearSession('Your session expired. Please log in again.')
    }, safeDelay)

    return clearTimer
  }, [session, clearTimer, clearSession])

  // Sync login/logout across browser tabs
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== 'crucible_session') return
      const next = getStoredSession()
      if (!next || isTokenExpired(next.token)) {
        clearTimer()
        setSession(null)
      } else {
        setSession(next)
        setAuthNotice('')
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [clearTimer])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.token && session?.user),
      isAdmin: session?.user?.role === 'admin',
      authNotice,
      clearAuthNotice,
      login,
      register,
      logout,
    }),
    [session, authNotice, clearAuthNotice, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
