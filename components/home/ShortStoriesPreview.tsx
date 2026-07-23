"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Film, ChevronRight } from "lucide-react"
import { getPublicShortStories, type PublicShortStory } from "@/lib/api/shortStoriesPublic"
import { getViewedStoryIds } from "@/lib/viewedStories"
import { cloudinaryUrl, timeAgo } from "@/lib/utils"

export default function ShortStoriesPreview() {
  const [stories, setStories] = useState<PublicShortStory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await getPublicShortStories(1, 8, { days: 7 })
        if (cancelled) return
        if (res.success && res.data) {
          const viewed = getViewedStoryIds()
          const unseen = res.data.filter((s) => !viewed.includes(s.id))
          setStories(unseen.length > 0 ? unseen : res.data)
        } else {
          setError("Failed to load")
        }
      } catch {
        if (!cancelled) setError("Failed to load")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  if (loading || error || stories.length === 0) return null

  return (
    <section className="page-container pt-6 md:pt-8 pb-2">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Film size={18} style={{ color: "var(--accent)" }} />
          <h2 className="font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Short Stories
          </h2>
        </div>
        <Link href="/stories"
          className="text-xs font-bold tracking-wide uppercase flex items-center gap-1 hover:opacity-70 transition-opacity"
          style={{ color: "var(--accent)" }}>
          See all
          <ChevronRight size={12} />
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto scrollbar-none snap-x snap-mandatory -mx-4 px-4 pb-2">
        {stories.map((story) => (
          <Link
            key={story.id}
            href="/stories"
            className="snap-start shrink-0 w-44 rounded-2xl overflow-hidden group transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-muted)" }}
          >
            <div className="relative h-40 overflow-hidden" style={{ background: "var(--bg-subtle)" }}>
              {story.hero_image_url ? (
                <div className="absolute inset-0">
                  {/* Blurred background */}
                  <div
                    className="absolute inset-0 bg-cover bg-center blur-lg scale-110"
                    style={{ backgroundImage: `url(${cloudinaryUrl(story.hero_image_url, 200, 112)})` }}
                  />
                  {/* Sharp foreground */}
                  <img
                    src={cloudinaryUrl(story.hero_image_url, 200, 112)}
                    alt=""
                    className="w-full h-full object-cover relative z-10 transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Film size={28} style={{ color: "var(--text-faint)" }} />
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="text-sm font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-(--accent)"
                style={{ color: "var(--text-primary)" }}>
                {story.title}
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>
                  {timeAgo(story.created_at)}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
