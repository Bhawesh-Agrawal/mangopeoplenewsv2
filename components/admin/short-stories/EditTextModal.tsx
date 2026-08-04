"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import dynamic from "next/dynamic"
import { X, Link as LinkIcon, ExternalLink } from "lucide-react"
import type { ShortStory } from "@/types/shortStory"
import { setContentPreselectedText } from "@/components/editor/ContentMentionExtension"
import { setExternalLinkPreselectedText } from "@/components/editor/externalLinkNode"

const MangoBiteEditor = dynamic(
  () => import("@/components/editor/MangoBiteEditor"),
  { ssr: false }
)

interface EditTextModalProps {
  story: ShortStory
  onClose: () => void
  onSave: (storyId: string, patch: { title: string; short_story_content: string }) => void
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim()
}

export default function EditTextModal({ story, onClose, onSave }: EditTextModalProps) {
  const [title, setTitle] = useState(story.title)
  const [htmlContent, setHtmlContent] = useState(story.short_story_content ?? "")
  const editorRef = useRef<any>(null)

  const wordCount = htmlContent.trim()
    ? stripHtml(htmlContent).split(/\s+/).filter(Boolean).length
    : 0

  const handleSave = useCallback(() => {
    if (!editorRef.current) return
    const content = editorRef.current.getHTML()
    onSave(story.id, { title, short_story_content: content })
  }, [title, story.id, onSave])

  const handleInternalLink = useCallback(() => {
    const editor = editorRef.current
    if (!editor) return
    const { from, to } = editor.state.selection
    const selectedText = from !== to
      ? editor.state.doc.textBetween(from, to)
      : ""
    if (selectedText) setContentPreselectedText(selectedText)
    editor.chain().focus().insertContent("@").run()
  }, [])

  const handleExternalLink = useCallback(() => {
    const editor = editorRef.current
    if (!editor) return
    const { from, to } = editor.state.selection
    const selectedText = from !== to
      ? editor.state.doc.textBetween(from, to)
      : ""
    if (selectedText) setExternalLinkPreselectedText(selectedText)
    editor.chain().focus().insertContent("*").run()
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            Edit Story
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

        {/* Toolbar */}
        <label className="block mb-1 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Content
        </label>
        <div
          className="flex items-center gap-0.5 px-2 py-1.5 rounded-xl mb-2"
          style={{
            background: "var(--bg-subtle)",
            border: "1px solid var(--border)",
          }}
        >
          <button
            onClick={handleInternalLink}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-[var(--bg-muted)]"
            style={{ color: "var(--text-secondary)" }}
            title="Link to article or mango-bite"
          >
            <LinkIcon size={13} style={{ color: "#10b981" }} />
            Internal Link
          </button>
          <button
            onClick={handleExternalLink}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-[var(--bg-muted)]"
            style={{ color: "var(--text-secondary)" }}
            title="External link (nofollow)"
          >
            <ExternalLink size={13} style={{ color: "#6366f1" }} />
            External Link
          </button>
        </div>

        {/* TipTap editor */}
        <div
          className="rounded-xl overflow-hidden mb-1"
          style={{
            border: "1px solid var(--border)",
            background: "var(--bg-subtle)",
          }}
        >
          <MangoBiteEditor
            content={story.short_story_content ?? ""}
            onUpdate={(html: string) => setHtmlContent(html)}
            editorRef={editorRef}
          />
        </div>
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
            onClick={handleSave}
            disabled={!title.trim() || !htmlContent.trim()}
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
