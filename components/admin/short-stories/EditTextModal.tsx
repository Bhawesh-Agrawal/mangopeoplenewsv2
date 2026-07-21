"use client"

import { useState } from "react"
import { X } from "lucide-react"
import type { ShortStory } from "@/types/shortStory"

interface EditTextModalProps {
  story: ShortStory
  onClose: () => void
  onSave: (storyId: string, patch: { title: string; short_story_content: string }) => void
}

export default function EditTextModal({ story, onClose, onSave }: EditTextModalProps) {
  const [title, setTitle] = useState(story.title)
  const [content, setContent] = useState(story.short_story_content ?? "")

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            Edit Text
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <X size={18} style={{ color: "var(--text-muted)" }} />
          </button>
        </div>

        {/* Title field */}
        <label className="block mb-1 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none mb-4"
          style={{
            background: "var(--bg-subtle)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />

        {/* Short story field */}
        <label className="block mb-1 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Short Story
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none mb-1"
          style={{
            background: "var(--bg-subtle)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />
        <p className="text-[11px] mb-4" style={{ color: wordCount >= 80 && wordCount <= 100 ? "var(--positive)" : "var(--text-faint)" }}>
          {wordCount} words {wordCount >= 80 && wordCount <= 100 ? "— ideal length" : "(target: 80-100 words)"}
        </p>

        {/* Actions */}
        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-colors"
            style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(story.id, { title, short_story_content: content })}
            disabled={!title.trim() || !content.trim()}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-40"
            style={{ background: "var(--accent)" }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}
