import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api, tokenStore } from '../api/client'
import { AuthContext, useAuth } from './context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!tokenStore.get())

  useEffect(() => {
    if (!tokenStore.get()) return
    api
      .me()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password, remember) => {
    const res = await api.login(email, password)
    tokenStore.set(res.access_token, remember)
    setUser(res.user)
    return res.user
  }, [])

  const loginWithGoogle = useCallback(async (credential, remember = true) => {
    const res = await api.googleAuth(credential)
    if (res?.access_token) {
      tokenStore.set(res.access_token, remember)
      setUser(res.user)
      return { status: 'authenticated', user: res.user }
    }
    return res
  }, [])

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, loginWithGoogle, logout }),
    [user, loading, login, loginWithGoogle, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return null
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location }} />
  return children
}
