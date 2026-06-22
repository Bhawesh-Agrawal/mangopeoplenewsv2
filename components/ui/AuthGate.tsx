"use client"

import { useAuth } from "@/lib/auth/AuthContext"

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="w-8 h-8 rounded-full animate-pulse" style={{ background: "var(--accent-light)" }} />
      </div>
    )
  }

  return <>{children}</>
}
