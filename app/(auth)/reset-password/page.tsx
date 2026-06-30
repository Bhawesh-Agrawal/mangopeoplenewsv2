"use client"

import { useEffect, useState, Suspense } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { resetPassword } from "@/lib/api/auth"

export default function ResetPasswordPage() {
  return <Suspense><ResetPasswordForm /></Suspense>
}

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const initialToken = searchParams.get("token") ?? ""
  const [token, setToken] = useState(initialToken)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (initialToken && !token) {
      setToken(initialToken)
    }
  }, [initialToken, token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError("")

    if (!token.trim()) {
      setError("Please provide the reset token from your email.")
      return
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setSubmitting(true)
    try {
      await resetPassword(token.trim(), password)
      setSuccess(true)
    } catch {
      setError("Could not reset your password. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 py-10" style={{ background: "var(--bg)" }}>
      <Link href="/" className="mb-8 block text-center">
        <span className="relative block mx-auto h-10 w-10">
          <Image src="/logo.png" alt="Mango People News" fill sizes="80px" className="object-contain" />
        </span>
        <div className="font-display font-bold tracking-tight mt-3" style={{ fontSize: "26px", color: "var(--text-primary)", letterSpacing: "-0.01em" }}>
          Mango People News
        </div>
        <div className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          News for Every Indian
        </div>
      </Link>

      <div className="w-full rounded-2xl p-7 sm:p-10" style={{ maxWidth: "440px", background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ color: "var(--text-primary)" }}>
            Set new password
          </h1>
          <p className="text-base" style={{ color: "var(--text-muted)" }}>
            Enter your new password below.
          </p>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl text-sm font-medium" style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}>
            {error}
          </div>
        )}

        {success ? (
          <div className="space-y-5">
            <div className="text-4xl">✅</div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ color: "var(--text-primary)" }}>
                Password reset
              </h1>
              <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
                Your password has been updated successfully.
              </p>
            </div>
            <button
              onClick={() => router.push("/login")}
              className="w-full flex items-center justify-center rounded-xl text-base font-bold transition-opacity hover:opacity-90"
              style={{ height: "52px", background: "var(--accent)", color: "#ffffff" }}
            >
              Sign in with new password
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="reset-password" className="block text-sm font-semibold mb-2" style={{ color: "var(--text-secondary)" }}>New password</label>
              <input
                id="reset-password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="w-full text-base outline-none rounded-xl px-4"
                style={{ height: "52px", background: "var(--bg)", color: "var(--text-primary)", border: "1px solid var(--border)" }}
              />
            </div>

            <div>
              <label htmlFor="reset-confirm" className="block text-sm font-semibold mb-2" style={{ color: "var(--text-secondary)" }}>Confirm new password</label>
              <input
                id="reset-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Repeat your password"
                className="w-full text-base outline-none rounded-xl px-4"
                style={{ height: "52px", background: "var(--bg)", color: "var(--text-primary)", border: "1px solid var(--border)" }}
              />
            </div>

            {!initialToken && (
              <div>
                <label htmlFor="reset-token" className="block text-sm font-semibold mb-2" style={{ color: "var(--text-secondary)" }}>Reset token</label>
                <input
                  id="reset-token"
                  type="text"
                  required
                  value={token}
                  onChange={e => setToken(e.target.value)}
                  placeholder="Paste the token from your email"
                  className="w-full text-base outline-none rounded-xl px-4"
                  style={{ height: "52px", background: "var(--bg)", color: "var(--text-primary)", border: "1px solid var(--border)" }}
                />
              </div>
            )}

            <PrimaryButton submitting={submitting} label="Reset password" />

            <div className="text-sm text-center" style={{ color: "var(--text-muted)" }}>
              <Link href="/login" className="font-semibold transition-opacity hover:opacity-70" style={{ color: "var(--accent)" }}>
                Back to sign in
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function PrimaryButton({ submitting, label }: { submitting: boolean; label: string }) {
  return (
    <button type="submit" disabled={submitting}
      className="w-full flex items-center justify-center rounded-xl text-base font-bold transition-opacity disabled:opacity-50 hover:opacity-90"
      style={{ height: "52px", background: "var(--accent)", color: "#ffffff" }}>
      {submitting ? "Please wait\u2026" : label}
    </button>
  )
}
