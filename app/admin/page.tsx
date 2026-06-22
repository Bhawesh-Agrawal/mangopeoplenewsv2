"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth/AuthContext"

export default function AdminIndex() {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.replace("/login?redirect=/admin")
      return
    }
    if (user.role === "editor" || user.role === "super_admin") {
      router.replace("/admin/dashboard")
    } else {
      router.replace("/admin/editor")
    }
  }, [user, loading, router])

  return null
}
