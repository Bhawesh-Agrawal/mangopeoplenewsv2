"use client"

import { useState, useEffect } from "react"
import { X, Star } from "lucide-react"
import { getFeedbackQuestion, submitFeedback, type FeedbackQuestion } from "@/lib/api/engagement"

interface FeedbackOverlayProps {
  visible: boolean
  articleId: string
  readingTime: number
  scrollDepth: number
  onDismiss: () => void
  onSubmit: () => void
}

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0)

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform hover:scale-110"
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          <Star
            size={24}
            fill={star <= (hovered || value) ? "var(--accent)" : "none"}
            style={{ color: "var(--accent)" }}
          />
        </button>
      ))}
    </div>
  )
}

export default function FeedbackOverlay({
  visible,
  articleId,
  readingTime,
  scrollDepth,
  onDismiss,
  onSubmit,
}: FeedbackOverlayProps) {
  const [show, setShow] = useState(false)
  const [dismissing, setDismissing] = useState(false)
  const [question, setQuestion] = useState<FeedbackQuestion | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [rating, setRating] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (visible && !show) {
      getFeedbackQuestion()
        .then(res => {
          if (res.success && res.data) {
            setQuestion(res.data)
            setShow(true)
          }
        })
        .catch(() => {})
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

  const toggleOption = (option: string) => {
    if (!question) return
    if (question.type === "multi") {
      setSelected(prev =>
        prev.includes(option) ? prev.filter(o => o !== option) : [...prev, option]
      )
    } else {
      setSelected([option])
    }
  }

  const handleSubmit = async () => {
    if (!question) return
    const answer = question.type === "rating" ? String(rating) : selected.join(", ")
    if (!answer || (question.type === "rating" && rating === 0)) return

    setSubmitting(true)
    try {
      await submitFeedback({
        article_id: articleId,
        question_id: question.id,
        answer,
        rating: question.type === "rating" ? rating : undefined,
        reading_time_seconds: readingTime,
        scroll_depth: scrollDepth,
      })
      setSubmitted(true)
      onSubmit()
      setTimeout(dismiss, 1500)
    } catch {
      dismiss()
    } finally {
      setSubmitting(false)
    }
  }

  const canSubmit =
    question &&
    !submitting &&
    !submitted &&
    ((question.type === "rating" && rating > 0) ||
      (question.type !== "rating" && selected.length > 0))

  if (!show || !question) return null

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
        <div className="w-10 h-1 rounded-full mx-auto mb-4" style={{ background: "var(--border)" }} />

        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
            Quick feedback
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

        <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
          If you&apos;re enjoying reading the article, it would be of great help if you could provide us feedback. It takes just 10 seconds and helps us improve Mango People News for you.
        </p>

        <FeedbackContent
          question={question}
          selected={selected}
          rating={rating}
          onSelect={toggleOption}
          onRate={setRating}
        />

        {submitted ? (
          <p className="text-sm font-semibold text-center py-3" style={{ color: "var(--positive, #16a34a)" }}>
            Thank you for your feedback!
          </p>
        ) : (
          <div className="flex gap-3 mt-4">
            <button
              onClick={dismiss}
              className="flex-1 py-2.5 text-xs font-semibold rounded-lg transition-opacity hover:opacity-80"
              style={{
                background: "var(--bg-subtle)",
                color: "var(--text-muted)",
                border: "1px solid var(--border)",
              }}
            >
              Skip
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex-1 py-2.5 text-xs font-semibold rounded-lg transition-opacity hover:opacity-90 disabled:opacity-40"
              style={{
                background: "var(--accent)",
                color: "#fff",
              }}
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        )}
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
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
            Quick feedback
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

        <p className="text-[11px] mb-3" style={{ color: "var(--text-muted)" }}>
          Help us improve Mango People News for you
        </p>

        <FeedbackContent
          question={question}
          selected={selected}
          rating={rating}
          onSelect={toggleOption}
          onRate={setRating}
        />

        {submitted ? (
          <p className="text-xs font-semibold text-center py-2" style={{ color: "var(--positive, #16a34a)" }}>
            Thank you!
          </p>
        ) : (
          <div className="flex gap-2 mt-3">
            <button
              onClick={dismiss}
              className="flex-1 py-2 text-[11px] font-semibold rounded-lg transition-opacity hover:opacity-80"
              style={{
                background: "var(--bg-subtle)",
                color: "var(--text-muted)",
                border: "1px solid var(--border)",
              }}
            >
              Skip
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="flex-1 py-2 text-[11px] font-semibold rounded-lg transition-opacity hover:opacity-90 disabled:opacity-40"
              style={{
                background: "var(--accent)",
                color: "#fff",
              }}
            >
              {submitting ? "..." : "Submit"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function FeedbackContent({
  question,
  selected,
  rating,
  onSelect,
  onRate,
}: {
  question: FeedbackQuestion
  selected: string[]
  rating: number
  onSelect: (option: string) => void
  onRate: (value: number) => void
}) {
  if (question.type === "rating") {
    return (
      <div className="mb-2">
        <p className="text-sm font-medium mb-3" style={{ color: "var(--text-primary)" }}>
          {question.question}
        </p>
        <div className="flex justify-center">
          <StarRating value={rating} onChange={onRate} />
        </div>
      </div>
    )
  }

  return (
    <div className="mb-2">
      <p className="text-sm font-medium mb-3" style={{ color: "var(--text-primary)" }}>
        {question.question}
      </p>
      <div className="flex flex-col gap-2">
        {question.options.map(option => {
          const isSelected = selected.includes(option)
          return (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(option)}
              className="text-left text-sm px-4 py-2.5 rounded-lg transition-all"
              style={{
                background: isSelected ? "var(--accent-light)" : "var(--bg-subtle)",
                color: isSelected ? "var(--accent)" : "var(--text-secondary)",
                border: `1px solid ${isSelected ? "var(--accent)" : "var(--border)"}`,
                fontWeight: isSelected ? 600 : 400,
              }}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}
