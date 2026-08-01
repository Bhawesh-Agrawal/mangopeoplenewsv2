"use client"

import { useEffect, useState, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, XCircle, Loader2 } from "lucide-react"

type State = "loading" | "success" | "error"

export default function UnsubscribePage() {
  return <Suspense><UnsubscribeForm /></Suspense>
}

function UnsubscribeForm() {
  const searchParams = useSearchParams()
  const [state, setState] = useState<State>("loading")
  const [message, setMessage] = useState("")

  const token = searchParams.get("token")

  useEffect(() => {
    if (!token) {
      setState("error")
      setMessage("No unsubscribe token found. Please check the link in your email.")
      return
    }

    fetch("/api/backend/newsletter/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async res => {
        const data = await res.json()
        if (data.success) {
          setState("success")
          setMessage(data.message ?? "You have been unsubscribed.")
        } else {
          setState("error")
          setMessage(data.message ?? "Unsubscribe failed. Please try again.")
        }
      })
      .catch(() => {
        setState("error")
        setMessage("Something went wrong. Please try again later.")
      })
  }, [token])

  return (
    <section style={{ background: "var(--bg-surface)" }} className="relative overflow-hidden py-16 md:py-24">
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-5" style={{ background: "var(--accent)" }} />
      <div className="absolute bottom-0 left-10 w-72 h-72 rounded-full opacity-5" style={{ background: "var(--accent)" }} />

      <div className="page-container relative z-10 max-w-lg mx-auto">
        <div className="p-8 rounded-2xl" style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
          {state === "loading" && (
            <div className="space-y-5">
              <Loader2 size={28} className="animate-spin" style={{ color: "var(--accent)" }} />
              <div>
                <h1 className="text-2xl font-bold tracking-tight mb-2"
                  style={{ color: "var(--text-primary)" }}>
                  Processing your request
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
                <h1 className="text-2xl font-bold tracking-tight mb-2"
                  style={{ color: "var(--text-primary)" }}>
                  Unsubscribed
                </h1>
                <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {message}
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <Link
                  href="/newsletter"
                  className="w-full flex items-center justify-center rounded-xl text-base font-bold transition-opacity hover:opacity-90"
                  style={{ height: "48px", background: "var(--accent)", color: "#ffffff" }}
                >
                  Re-subscribe
                </Link>
                <Link
                  href="/"
                  className="w-full flex items-center justify-center rounded-xl text-base font-medium transition-opacity hover:opacity-70"
                  style={{
                    height: "48px",
                    border: "1px solid var(--border)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Go to homepage
                </Link>
              </div>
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
                <h1 className="text-2xl font-bold tracking-tight mb-2"
                  style={{ color: "var(--text-primary)" }}>
                  Something went wrong
                </h1>
                <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {message}
                </p>
              </div>
              <Link
                href="/"
                className="w-full flex items-center justify-center rounded-xl text-base font-bold transition-opacity hover:opacity-90"
                style={{ height: "48px", background: "var(--accent)", color: "#ffffff" }}
              >
                Go to homepage
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
