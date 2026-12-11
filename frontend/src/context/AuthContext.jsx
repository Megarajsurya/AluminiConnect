import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  authApi,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  userApi,
} from '../services/api.js'
import { AuthContext } from './authContext.js'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY))
  const [user, setUser] = useState(() => readStoredUser())
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)))

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const persistUser = useCallback((nextUser) => {
    setUser(nextUser)
    if (nextUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(USER_STORAGE_KEY)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!activeToken) {
      clearSession()
      setLoading(false)
      return null
    }

    try {
      const data = await userApi.getProfile()
      persistUser(data.user)
      return data.user
    } catch {
      clearSession()
      return null
    } finally {
      setLoading(false)
    }
  }, [clearSession, persistUser])

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!storedToken) {
      return undefined
    }

    let cancelled = false
    userApi
      .getProfile()
      .then((data) => {
        if (!cancelled) {
          persistUser(data.user)
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession()
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [clearSession, persistUser])

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession()
      setLoading(false)
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [clearSession])

  const login = useCallback(
    async (credentials) => {
      const data = await authApi.login(credentials)
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
      return data
    },
    [],
  )

  const register = useCallback(async (payload) => {
    return authApi.register(payload)
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshProfile,
      updateUser: persistUser,
    }),
    [user, token, loading, login, register, logout, refreshProfile, persistUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
