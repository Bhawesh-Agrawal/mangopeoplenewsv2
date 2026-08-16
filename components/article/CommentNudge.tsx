"use client"

import { useState, useEffect } from "react"
import { MessageCircle } from "lucide-react"

interface CommentNudgeProps {
  visible: boolean
  onDismiss: () => void
}

export default function CommentNudge({ visible, onDismiss }: CommentNudgeProps) {
  const [show, setShow] = useState(false)
  const [dismissing, setDismissing] = useState(false)

  useEffect(() => {
    if (visible && !show) {
      setShow(true)
      const timer = setTimeout(() => {
        dismiss()
      }, 5000)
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

  return (
    <div
      className={`w-full mt-4 py-3 px-4 flex items-center gap-3 transition-all duration-300 ${
        dismissing ? "opacity-0 -translate-y-2" : "opacity-100 translate-y-0"
      }`}
      style={{
        background: "var(--accent-light)",
        border: "1px solid var(--accent)",
        borderRadius: "12px",
        color: "var(--text-primary)",
      }}
    >
      <MessageCircle size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
      <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
        Enjoying this article? Share your thoughts in the comments below
      </p>
      <button
        onClick={dismiss}
        className="ml-auto text-xs font-semibold transition-opacity hover:opacity-70"
        style={{ color: "var(--accent)" }}
      >
        Got it
      </button>
    </div>
  )
}
