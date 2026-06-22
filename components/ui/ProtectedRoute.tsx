"use client"

import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth/AuthContext"

interface Props {
  children: React.ReactNode
  requiredRole?: "author" | "editor" | "super_admin"
}

const ROLE_WEIGHT: Record<string, number> = {
  reader: 0, author: 1, editor: 2, super_admin: 3,
}

export default function ProtectedRoute({ children, requiredRole }: Props) {
  const { isLoggedIn, loading, user } = useAuth()
  const router = useRouter()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="space-y-3 w-48">
          <div className="skeleton h-3 w-full rounded" />
          <div className="skeleton h-3 w-4/5 rounded" />
          <div className="skeleton h-3 w-3/5 rounded" />
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    router.push("/login")
    return null
  }

  if (requiredRole) {
    const userWeight = ROLE_WEIGHT[user?.role ?? "reader"]
    const requiredWeight = ROLE_WEIGHT[requiredRole]
    if (userWeight < requiredWeight) {
      router.push("/")
      return null
    }
  }

  return <>{children}</>
}
