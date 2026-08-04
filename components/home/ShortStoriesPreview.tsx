"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Film } from "lucide-react"
import { getPublicShortStories, type PublicShortStory } from "@/lib/api/shortStoriesPublic"
import { getViewedStoryIds } from "@/lib/viewedStories"
import { cloudinaryUrl, timeAgo } from "@/lib/utils"
import ShortStoriesOverlay from "@/components/short-stories/ShortStoriesOverlay"

function isHtmlContent(content: string): boolean {
  return /<[a-z][\s\S]*>/i.test(content)
}

function parseBullets(content: string | null): string[] {
  if (!content) return []
  if (isHtmlContent(content)) return []
  return content
    .split(/\s*[•\u2022\u25CF\u25AA]\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export default function ShortStoriesPreview() {
  const [stories, setStories] = useState<PublicShortStory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [overlayOpen, setOverlayOpen] = useState(false)
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)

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

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.matchMedia("(max-width: 767px)").matches)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const handleStoryClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, slug: string | null) => {
      if (isMobile && slug) {
        e.preventDefault()
        setSelectedSlug(slug)
        setOverlayOpen(true)
      }
    },
    [isMobile]
  )

  if (loading || error || stories.length === 0) return null

  return (
    <>
      <section className="page-container pt-6 md:pt-8 pb-2 overflow-hidden">
        <div className="flex items-center justify-between mb-5 pb-3" style={{ borderBottom: "2px solid var(--border)" }}>
          <div className="flex items-center gap-2">
            <Film size={18} style={{ color: "var(--accent)" }} />
            <h2 className="text-display-lg font-bold tracking-tight uppercase" style={{ color: "var(--text-primary)" }}>
              Mango Bites
            </h2>
          </div>
          <Link href="/mango-bites"
            className="text-xs font-bold tracking-wide uppercase hover:opacity-70 transition-opacity"
            style={{ color: "var(--accent)" }}>
            See all →
          </Link>
        </div>

        <div className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory -mx-4 px-4 pb-2">
          {stories.map((story) => {
            const href = story.slug ? `/mango-bite/${story.slug}` : "/mango-bites"
            const bullets = parseBullets(story.short_story_content).slice(0, 2)
            return (
              <Link
                key={story.id}
                href={href}
                onClick={(e) => handleStoryClick(e, story.slug)}
                className="snap-start shrink-0 w-56 md:w-60 rounded-xl overflow-hidden group transition-all duration-200 hover:shadow-lg active:scale-[0.98]"
                style={{ background: "var(--bg-surface)", border: "1px solid var(--border-muted)" }}
              >
                <div className="relative h-36 overflow-hidden" style={{ background: "var(--bg-subtle)" }}>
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
                </div>
                <div className="p-3.5">
                  <p className="text-sm font-bold leading-snug line-clamp-3 transition-colors duration-150 group-hover:text-[var(--accent)]"
                    style={{ color: "var(--text-primary)" }}>
                    {story.title}
                  </p>
                  {bullets.length > 0 ? (
                    <div className="mt-2 space-y-1">
                      {bullets.map((line, i) => (
                        <p key={i} className="text-[11px] leading-snug line-clamp-2 flex gap-1"
                          style={{ color: "var(--text-muted)" }}>
                          <span className="flex-shrink-0" style={{ color: "var(--accent)" }}>•</span>
                          <span>{line}</span>
                        </p>
                      ))}
                    </div>
                  ) : story.short_story_content && isHtmlContent(story.short_story_content) ? (
                    <div
                      className="mt-2 text-[11px] leading-snug line-clamp-3 story-content-preview"
                      style={{ color: "var(--text-muted)" }}
                      dangerouslySetInnerHTML={{ __html: story.short_story_content }}
                    />
                  ) : null}
                  <div className="mt-2.5 text-[11px]" style={{ color: "var(--text-faint)" }}>
                    {timeAgo(story.created_at)}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <ShortStoriesOverlay
        isOpen={overlayOpen}
        onClose={() => {
          setOverlayOpen(false)
          setSelectedSlug(null)
        }}
        initialStories={stories}
        initialHasMore={true}
        startSlug={selectedSlug}
      />
    </>
  )
}
