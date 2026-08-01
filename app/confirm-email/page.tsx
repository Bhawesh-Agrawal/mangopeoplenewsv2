"use client"

import { useEffect, useState, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, XCircle, Loader2 } from "lucide-react"

type State = "loading" | "success" | "error"

export default function ConfirmEmailPage() {
  return <Suspense><ConfirmEmailForm /></Suspense>
}

function ConfirmEmailForm() {
  const searchParams = useSearchParams()
  const [state, setState] = useState<State>("loading")
  const [message, setMessage] = useState("")

  const token = searchParams.get("token")

  useEffect(() => {
    if (!token) {
      setState("error")
      setMessage("No confirmation token found. Please check the link in your email.")
      return
    }

    fetch("/api/backend/newsletter/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async res => {
        const data = await res.json()
        if (data.success) {
          setState("success")
          setMessage(data.message ?? "Subscription confirmed! Welcome aboard.")
        } else {
          setState("error")
          const msg: string = data.message ?? ""
          if (msg.toLowerCase().includes("already used")) {
            setMessage("This confirmation link has already been used. Your subscription is active.")
          } else if (msg.toLowerCase().includes("invalid")) {
            setMessage("This confirmation link is invalid. Please subscribe again to get a new one.")
          } else {
            setMessage(msg || "Confirmation failed. Please try again.")
          }
        }
      })
      .catch(() => {
        setState("error")
        setMessage("Something went wrong. Please try again later.")
      })
  }, [token])

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 py-10"
      style={{ background: "var(--bg)" }}
    >
      <Link href="/" className="mb-6 block text-center">
        <img
          src="/logo.png"
          alt="Mango People News"
          className="mx-auto h-[72px] w-auto"
        />
        <span className="mt-1 block text-xl font-bold tracking-tight font-[family-name:var(--font-plus-jakarta)]" style={{ color: "var(--text-primary)" }}>
          Mango People News
        </span>
      </Link>

      <div
        className="w-full rounded-2xl p-7 sm:p-10"
        style={{
          maxWidth: "440px",
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
        }}
      >
        {state === "loading" && (
          <div className="space-y-5">
            <Loader2 size={28} className="animate-spin" style={{ color: "var(--accent)" }} />
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2"
                style={{ color: "var(--text-primary)" }}>
                Confirming your subscription
              </h1>
              <p className="text-base" style={{ color: "var(--text-muted)" }}>Just a moment\u2026</p>
            </div>
          </div>
        )}

        {state === "success" && (
          <div className="space-y-6">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: "rgba(22,163,74,0.1)" }}
            >
              <CheckCircle2 size={24} style={{ color: "#16a34a" }} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2"
                style={{ color: "var(--text-primary)" }}>
                You&apos;re all set!
              </h1>
              <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {message}
              </p>
            </div>
            <Link
              href="/"
              className="w-full flex items-center justify-center rounded-xl text-base font-bold transition-opacity hover:opacity-90"
              style={{
                height: "52px",
                background: "var(--accent)",
                color: "#ffffff",
              }}
            >
              Go to homepage
            </Link>
          </div>
        )}

        {state === "error" && (
          <div className="space-y-6">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: "rgba(185,28,28,0.08)" }}
            >
              <XCircle size={24} style={{ color: "var(--breaking)" }} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2"
                style={{ color: "var(--text-primary)" }}>
                Confirmation failed
              </h1>
              <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {message}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href="/newsletter"
                className="w-full flex items-center justify-center rounded-xl text-base font-bold transition-opacity hover:opacity-90"
                style={{ height: "52px", background: "var(--accent)", color: "#ffffff" }}
              >
                Subscribe again
              </Link>
              <Link
                href="/"
                className="w-full flex items-center justify-center rounded-xl text-base font-medium transition-opacity hover:opacity-70"
                style={{
                  height: "52px",
                  border: "1px solid var(--border)",
                  color: "var(--text-secondary)",
                }}
              >
                Go to homepage
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
