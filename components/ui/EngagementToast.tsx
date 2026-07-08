"use client"

import { useEffect, useState } from "react"
import { CheckCircle2 } from "lucide-react"

interface EngagementToastProps {
  message: string
  onDone: () => void
}

export default function EngagementToast({ message, onDone }: EngagementToastProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const fadeTimer = setTimeout(() => setVisible(false), 3500)
    const removeTimer = setTimeout(onDone, 4000)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(removeTimer)
    }
  }, [onDone])

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-[300] flex items-center gap-2.5 px-5 py-3"
      style={{
        transform: "translateX(-50%)",
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        color: "var(--text-primary)",
        fontFamily: "var(--font-body)",
        fontSize: "14px",
        fontWeight: 500,
        boxShadow: "var(--shadow-elevated)",
        animation: visible
          ? "toastIn 250ms ease forwards"
          : "toastOut 250ms ease forwards",
      }}
    >
      <CheckCircle2
        size={16}
        style={{ color: "var(--positive)", flexShrink: 0 }}
      />
      <span>{message}</span>

      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(-50%) translateY(12px) }
          to { opacity: 1; transform: translateX(-50%) translateY(0) }
        }
        @keyframes toastOut {
          from { opacity: 1 }
          to { opacity: 0 }
        }
      `}</style>
    </div>
  )
}
