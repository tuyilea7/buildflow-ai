import React, { createContext, useContext, useState, useCallback } from 'react'
import type { User, UserRole } from '../types'
import { authApi, setToken, clearToken, getToken, type ApiUser } from '../lib/api'

interface AuthContextValue {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  isAuthenticated: boolean
  hasRole: (...roles: UserRole[]) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

// Convert backend user shape → frontend User type
function toUser(u: ApiUser): User {
  return {
    id:         u.id,
    name:       u.name,
    email:      u.email,
    role:       u.role as UserRole,
    department: u.department,
    phone:      u.phone,
    active:     u.active,
    createdAt:  u.created_at,
    lastLogin:  u.last_login,
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => getToken())
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bf_user')
    return saved ? JSON.parse(saved) : null
  })

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await authApi.login(email, password)
      const frontendUser = toUser(res.user)
      setToken(res.access_token)
      setTokenState(res.access_token)
      setUser(frontendUser)
      localStorage.setItem('bf_user', JSON.stringify(frontendUser))
      return { ok: true }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed.'
      return { ok: false, error: msg }
    }
  }, [])

  const logout = useCallback(() => {
    clearToken()
    setTokenState(null)
    setUser(null)
  }, [])

  const hasRole = useCallback((...roles: UserRole[]) => {
    if (!user) return false
    return roles.includes(user.role)
  }, [user])

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!user && !!token, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
