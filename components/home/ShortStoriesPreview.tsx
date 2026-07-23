"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Film } from "lucide-react"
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
    <section className="page-container pt-6 md:pt-8 pb-2 overflow-hidden">
      <div className="flex items-center justify-between mb-5 pb-3" style={{ borderBottom: "2px solid var(--border)" }}>
        <div className="flex items-center gap-2">
          <Film size={18} style={{ color: "var(--accent)" }} />
          <h2 className="text-display-lg font-bold tracking-tight uppercase" style={{ color: "var(--text-primary)" }}>
            Short Stories
          </h2>
        </div>
        <Link href="/stories"
          className="text-xs font-bold tracking-wide uppercase hover:opacity-70 transition-opacity"
          style={{ color: "var(--accent)" }}>
          See all →
        </Link>
      </div>

      <div className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory -mx-4 px-4 pb-2">
        {stories.map((story) => (
          <Link
            key={story.id}
            href="/stories"
            className="snap-start shrink-0 w-52 md:w-56 rounded-xl overflow-hidden group transition-all duration-200 hover:shadow-lg active:scale-[0.98]"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border-muted)" }}
          >
            <div className="relative h-44 overflow-hidden" style={{ background: "var(--bg-subtle)" }}>
              {story.hero_image_url ? (
                <>
                  <img
                    src={cloudinaryUrl(story.hero_image_url, 448, 252)}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)" }} />
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ background: "var(--bg-subtle)" }}>
                  <Film size={32} style={{ color: "var(--text-faint)" }} />
                </div>
              )}
              {/* <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide"
                style={{ background: "var(--accent)", color: "#fff" }}>
                <Film size={10} />
                Story
              </span> */}
            </div>
            <div className="p-3.5">
              <p className="text-sm font-bold leading-snug line-clamp-2 transition-colors duration-150 group-hover:text-[var(--accent)]"
                style={{ color: "var(--text-primary)" }}>
                {story.title}
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                {story.author && (
                  <span className="font-semibold truncate" style={{ color: "var(--text-secondary)" }}>
                    {story.author}
                  </span>
                )}
                {story.author && <span>·</span>}
                <span className="flex items-center gap-1 flex-shrink-0">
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
