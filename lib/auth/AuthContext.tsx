"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"
import type { User } from "@/lib/types"

interface AuthContextValue {
  user: User | null
  loading: boolean
  isLoggedIn: boolean
  isEditor: boolean
  isAuthor: boolean
  isSuperAdmin: boolean
  emailVerified: boolean
  login: (email: string, password: string, turnstileToken?: string) => Promise<void>
  register: (email: string, password: string, fullName: string, turnstileToken?: string) => Promise<void>
  googleLogin: (idToken: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getRoleLevel(role: string): number {
  const levels: Record<string, number> = {
    reader: 0,
    author: 1,
    editor: 2,
    super_admin: 3,
  }
  return levels[role] ?? -1
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchUser = useCallback(async () => {
    try {
      const hasToken = document.cookie.split(";").some((c) => c.trim().startsWith("mpn_token="))
      if (!hasToken) {
        setUser(null)
        return
      }
      const res = await fetch("/api/auth/me")
      if (res.ok) {
        const json = await res.json()
        setUser(json.data ?? null)
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  useEffect(() => {
    const handleExpired = () => {
      setUser(null)
    }
    window.addEventListener("auth:session-expired", handleExpired)
    return () => window.removeEventListener("auth:session-expired", handleExpired)
  }, [])

  const login = useCallback(
    async (email: string, password: string, turnstileToken?: string) => {
      const body: Record<string, string> = { email, password }
      if (turnstileToken) body["cf-turnstile-response"] = turnstileToken
      const res = await fetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) {
        const err = new Error(json.message ?? "Login failed") as Error & { status: number; data: unknown }
        err.status = res.status
        err.data = json
        throw err
      }
      await fetchUser()
    },
    [fetchUser],
  )

  const register = useCallback(
    async (email: string, password: string, fullName: string, turnstileToken?: string) => {
      const body: Record<string, string> = { email, password, full_name: fullName }
      if (turnstileToken) body["cf-turnstile-response"] = turnstileToken
      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) {
        const err = new Error(json.message ?? "Registration failed") as Error & { status: number; data: unknown }
        err.status = res.status
        err.data = json
        throw err
      }
      await fetchUser()
    },
    [fetchUser],
  )

  const googleLogin = useCallback(
    async (idToken: string) => {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        body: JSON.stringify({ id_token: idToken }),
      })
      const json = await res.json()
      if (!res.ok) {
        const err = new Error(json.message ?? "Google login failed") as Error & { status: number; data: unknown }
        err.status = res.status
        err.data = json
        throw err
      }
      await fetchUser()
    },
    [fetchUser],
  )

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
  }, [])

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" })
      if (res.ok) {
        await fetchUser()
      }
    } catch {
      setUser(null)
    }
  }, [fetchUser])

  const roleLevel = user ? getRoleLevel(user.role) : -1

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isLoggedIn: !!user,
        isEditor: roleLevel >= 2,
        isAuthor: roleLevel >= 1,
        isSuperAdmin: roleLevel >= 3,
        emailVerified: user?.email_verified ?? false,
        login,
        register,
        googleLogin,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
