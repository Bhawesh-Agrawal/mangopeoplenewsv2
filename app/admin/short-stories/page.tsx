"use client"

import { useState, useCallback } from "react"
import { BookOpen } from "lucide-react"
import UrlSubmitForm from "@/components/admin/short-stories/UrlSubmitForm"
import ShortStoryPreview from "@/components/admin/short-stories/ShortStoryPreview"
import ShortStoryList from "@/components/admin/short-stories/ShortStoryList"
import type { ShortStory } from "@/types/shortStory"

export default function AdminShortStoriesPage() {
  const [previewStoryId, setPreviewStoryId] = useState<string | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleSubmitted = useCallback((story: ShortStory) => {
    setPreviewStoryId(story.id)
    setRefreshTrigger((n) => n + 1)
  }, [])

  return (
    <div className="space-y-6" style={{ maxWidth: "1280px" }}>
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <BookOpen size={22} style={{ color: "var(--accent)" }} />
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Short Stories
          </h1>
        </div>
        <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
          Extract articles and generate AI-powered short stories for the feed.
        </p>
      </div>

      {/* URL input + Live preview */}
      <div
        className="flex flex-col lg:flex-row gap-4 p-4 rounded-2xl"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
      >
        {/* Left: URL form */}
        <div className="flex-1 min-w-0">
          <h2
            className="text-xs font-bold uppercase tracking-wider mb-3"
            style={{ color: "var(--text-muted)" }}
          >
            Submit Article
          </h2>
          <UrlSubmitForm onSubmitted={handleSubmitted} />
        </div>

        {/* Right: Live preview */}
        <div className="flex-shrink-0 flex justify-center lg:justify-end">
          <ShortStoryPreview storyId={previewStoryId} />
        </div>
      </div>

      {/* Story lists */}
      <ShortStoryList refreshTrigger={refreshTrigger} />
    </div>
  )
}
