"use client"

import React, { useState, useRef, useEffect } from "react"
import { type SuggestionProps } from "@tiptap/suggestion"
import { ExternalLink, ArrowRight, Check } from "lucide-react"

export default function ExternalLinkSuggestion({
  command,
}: SuggestionProps) {
  const [url, setUrl] = useState("")
  const [step, setStep] = useState<"url" | "label">("url")
  const [label, setLabel] = useState("")
  const urlInputRef = useRef<HTMLInputElement>(null)
  const labelInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    urlInputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (step === "label") {
      labelInputRef.current?.focus()
    }
  }, [step])

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return
    setStep("label")
  }

  const handleLabelSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!label.trim()) return
    command({ href: url.trim(), label: label.trim() } as any)
  }

  return (
    <div>
      {step === "url" ? (
        <form onSubmit={handleUrlSubmit} className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <ExternalLink size={14} style={{ color: "var(--accent)" }} />
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
              External Link
            </span>
          </div>
          <input
            ref={urlInputRef}
            type="url"
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="w-full px-3 py-2 rounded-xl text-sm bg-transparent outline-none mb-2"
            style={{ border: "1px solid var(--border)", color: "var(--text-primary)" }}
          />
          <p className="text-[11px] mb-2" style={{ color: "var(--text-muted)" }}>
            Link will have rel="nofollow noopener noreferrer"
          </p>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!url.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-40"
              style={{ background: "var(--accent)", color: "#fff" }}
            >
              Continue <ArrowRight size={12} />
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleLabelSubmit} className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <ExternalLink size={14} style={{ color: "var(--accent)" }} />
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
              Link Text
            </span>
          </div>
          <div
            className="mb-2 px-3 py-2 rounded-xl text-xs truncate"
            style={{ background: "var(--bg)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}
          >
            {url}
          </div>
          <input
            ref={labelInputRef}
            type="text"
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="Type the visible link text…"
            className="w-full px-3 py-2 rounded-xl text-sm bg-transparent outline-none mb-2"
            style={{ border: "1px solid var(--border)", color: "var(--text-primary)" }}
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setStep("url")}
              className="px-3 py-2 rounded-xl text-xs font-medium transition-colors hover:opacity-70"
              style={{ border: "1px solid var(--border)", color: "var(--text-muted)" }}
            >
              Back
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-80"
              style={{ background: "var(--accent)", color: "#fff" }}
            >
              Insert <Check size={12} />
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
