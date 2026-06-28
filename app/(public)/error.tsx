"use client"

import { useRouter } from "next/navigation"
import { AlertTriangle } from "lucide-react"

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const router = useRouter()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center" style={{ background: "var(--bg)" }}>
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: "rgba(185,28,28,0.08)" }}
      >
        <AlertTriangle size={24} style={{ color: "var(--breaking)" }} />
      </div>
      <h1 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
        Something went wrong
      </h1>
      <p className="text-sm mb-6 max-w-sm" style={{ color: "var(--text-muted)" }}>
        An unexpected error occurred. Please try again.
      </p>
      <div className="flex gap-3">
        <button
          onClick={() => reset()}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
          style={{ background: "var(--accent)", color: "#fff" }}
        >
          Try again
        </button>
        <button
          onClick={() => router.push("/")}
          className="px-5 py-2.5 rounded-xl text-sm font-medium transition-opacity hover:opacity-70"
          style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
        >
          Go home
        </button>
      </div>
    </div>
  )
}
