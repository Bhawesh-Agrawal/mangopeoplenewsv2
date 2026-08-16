"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { X, Zap, Video } from "lucide-react"

interface PostReadingOverlayProps {
  visible: boolean
  onDismiss: () => void
}

export default function PostReadingOverlay({ visible, onDismiss }: PostReadingOverlayProps) {
  const [show, setShow] = useState(false)
  const [dismissing, setDismissing] = useState(false)

  useEffect(() => {
    if (visible && !show) {
      setShow(true)
      const timer = setTimeout(() => {
        dismiss()
      }, 8000)
      return () => clearTimeout(timer)
    }
  }, [visible, show])

  const dismiss = () => {
    if (dismissing) return
    setDismissing(true)
    setTimeout(() => {
      setShow(false)
      onDismiss()
    }, 300)
  }

  if (!show) return null

  const cardStyle: React.CSSProperties = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "12px",
    transition: "transform 150ms, box-shadow 150ms",
    cursor: "pointer",
  }

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 sm:bottom-6 sm:right-6 sm:left-auto sm:top-auto sm:w-[360px] transition-all duration-300 ${
        dismissing ? "opacity-0 -translate-y-4" : "opacity-100 translate-y-0"
      }`}
    >
      {/* Mobile: drop-down sheet */}
      <div
        className="sm:hidden rounded-b-2xl p-5 pb-6"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          borderTop: "none",
          boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
        }}
      >
        {/* Drag handle */}
        <div className="w-10 h-1 rounded-full mx-auto mb-5" style={{ background: "var(--border)" }} />

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
            Enjoyed this article?
          </h3>
          <button
            onClick={dismiss}
            className="p-1.5 rounded-lg transition-colors hover:bg-(--bg-subtle)"
            style={{ color: "var(--text-muted)" }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
          Check out more on Mango People News
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Link href="/mango-bites" onClick={dismiss} style={cardStyle}>
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "var(--accent-light)", color: "var(--accent)" }}
              >
                <Zap size={16} />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                Mango Bite
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Quick reads under 1 min
            </p>
          </Link>

          <Link href="/videos" onClick={dismiss} style={cardStyle}>
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "var(--accent-light)", color: "var(--accent)" }}
              >
                <Video size={16} />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                Mango Lens
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Video news stories
            </p>
          </Link>
        </div>

        <button
          onClick={dismiss}
          className="w-full mt-4 py-2.5 text-xs font-semibold rounded-lg transition-opacity hover:opacity-80"
          style={{
            background: "var(--bg-subtle)",
            color: "var(--text-muted)",
            border: "1px solid var(--border)",
          }}
        >
          Not now
        </button>
      </div>

      {/* Desktop: floating card */}
      <div
        className="hidden sm:block rounded-2xl p-5"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
            Enjoyed this article?
          </h3>
          <button
            onClick={dismiss}
            className="p-1.5 rounded-lg transition-colors hover:bg-(--bg-subtle)"
            style={{ color: "var(--text-muted)" }}
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link href="/mango-bites" onClick={dismiss} style={cardStyle}>
            <div className="flex items-center gap-2 mb-1.5">
              <Zap size={14} style={{ color: "var(--accent)" }} />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                Mango Bite
              </span>
            </div>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Quick reads under 1 min
            </p>
          </Link>

          <Link href="/videos" onClick={dismiss} style={cardStyle}>
            <div className="flex items-center gap-2 mb-1.5">
              <Video size={14} style={{ color: "var(--accent)" }} />
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                Mango Lens
              </span>
            </div>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Video news stories
            </p>
          </Link>
        </div>
      </div>
    </div>
  )
}
