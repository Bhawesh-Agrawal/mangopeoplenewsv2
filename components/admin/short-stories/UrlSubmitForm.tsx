"use client"

import { useState } from "react"
import { Link as LinkIcon, Loader2, AlertCircle } from "lucide-react"
import { submitShortStory } from "@/lib/api/shortStories"
import type { ShortStory } from "@/types/shortStory"

interface UrlSubmitFormProps {
  onSubmitted: (story: ShortStory) => void
}

const URL_REGEX = /^https?:\/\/.+\..+/

export default function UrlSubmitForm({ onSubmitted }: UrlSubmitFormProps) {
  const [url, setUrl] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const trimmed = url.trim()
    if (!trimmed) {
      setError("Please enter a URL.")
      return
    }
    if (!URL_REGEX.test(trimmed)) {
      setError("Please enter a valid HTTP/HTTPS URL.")
      return
    }

    setSubmitting(true)
    try {
      const res = await submitShortStory(trimmed)
      if (res.success) {
        setUrl("")
        onSubmitted(res.data)
        if (res.data.extraction_status === "failed") {
          if (res.data.failure_reason === "target_rate_limited") {
            setError("This website is temporarily blocking requests. Please try again later.")
          } else {
            setError(`Extraction failed: ${res.data.failure_reason ?? "unknown error"}`)
          }
        }
      } else {
        setError(res.message ?? "Submission failed.")
      }
    } catch (err: unknown) {
      const e = err as Error & { data?: { message?: string } }
      setError(e?.data?.message ?? e?.message ?? "Something went wrong.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <LinkIcon
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "var(--text-faint)" }}
          />
          <input
            type="url"
            value={url}
            onChange={(e) => { setUrl(e.target.value); setError("") }}
            placeholder="Paste article URL..."
            disabled={submitting}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm outline-none transition-colors"
            style={{
              background: "var(--bg-subtle)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          />
        </div>
        <button
          type="submit"
          disabled={submitting || !url.trim()}
          className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-50"
          style={{ background: "var(--accent)" }}
        >
          {submitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            "Extract"
          )}
        </button>
      </div>

      {error && (
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium"
          style={{
            background: "rgba(185,28,28,0.07)",
            color: "var(--breaking)",
            border: "1px solid rgba(185,28,28,0.15)",
          }}
        >
          <AlertCircle size={14} />
          {error}
        </div>
      )}
    </form>
  )
}
