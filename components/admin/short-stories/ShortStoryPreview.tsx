"use client"

import { useEffect, useRef, useState } from "react"
import ShortStoryCard from "./ShortStoryCard"
import { listShortStories } from "@/lib/api/shortStories"
import type { ShortStory } from "@/types/shortStory"

interface ShortStoryPreviewProps {
  storyId: string | null
}

export default function ShortStoryPreview({ storyId }: ShortStoryPreviewProps) {
  const [story, setStory] = useState<ShortStory | null>(null)
  const [loading, setLoading] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!storyId) {
      setStory(null)
      return
    }

    let cancelled = false

    const findStory = async () => {
      setLoading(true)
      try {
        // Check pending list first
        const pendingRes = await listShortStories({ status: "pending_review", page: 1, limit: 50 })
        if (!cancelled && pendingRes.success) {
          const found = pendingRes.data.find((s) => s.id === storyId)
          if (found) {
            setStory(found)
            return found
          }
        }
        // Not in pending — check published (may have been approved)
        const approvedRes = await listShortStories({ status: "approved", page: 1, limit: 50 })
        if (!cancelled && approvedRes.success) {
          const found = approvedRes.data.find((s) => s.id === storyId)
          if (found) {
            setStory(found)
            return found
          }
        }
        return null
      } catch {
        return null
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    findStory()

    pollRef.current = setInterval(async () => {
      try {
        const pendingRes = await listShortStories({ status: "pending_review", page: 1, limit: 50 })
        if (cancelled) return

        const found = pendingRes.data?.find((s) => s.id === storyId)
        if (found) {
          setStory(found)
          if (found.extraction_status !== "pending") {
            clearInterval(pollRef.current!)
          }
          return
        }

        // Not in pending — check published
        const approvedRes = await listShortStories({ status: "approved", page: 1, limit: 50 })
        if (cancelled) return

        const approvedFound = approvedRes.data?.find((s) => s.id === storyId)
        if (approvedFound) {
          setStory(approvedFound)
          clearInterval(pollRef.current!)
        }
      } catch {
        // non-critical
      }
    }, 3000)

    return () => {
      cancelled = true
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [storyId])

  if (!storyId) {
    return (
      <div
        className="w-full max-w-[360px] rounded-2xl flex items-center justify-center p-8"
        style={{
          border: "2px dashed var(--border)",
          background: "var(--bg-subtle)",
          minHeight: "300px",
        }}
      >
        <p className="text-sm text-center" style={{ color: "var(--text-faint)" }}>
          Submit a URL to see a live preview
        </p>
      </div>
    )
  }

  if (loading && !story) {
    return (
      <div className="w-full max-w-[360px]">
        <ShortStoryCard
          story={{
            id: storyId,
            source_url: "",
            source_domain: "",
            title: "",
            author: null,
            published_at: null,
            raw_extracted_text: null,
            hero_image_url: null,
            additional_image_urls: [],
            short_story_content: null,
            extraction_method_used: null,
            extraction_status: "pending",
            failure_reason: null,
            ai_model_used: null,
            admin_status: "pending_review",
            admin_notes: null,
            reviewed_by: null,
            reviewed_at: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }}
          mode="preview"
        />
      </div>
    )
  }

  if (!story) return null

  return (
    <div className="w-full max-w-[360px]">
      <ShortStoryCard story={story} mode="preview" />
    </div>
  )
}
