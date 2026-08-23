"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Film } from "lucide-react"
import { getPublicShortStories, type PublicShortStory } from "@/lib/api/shortStoriesPublic"
import { getViewedStoryIds } from "@/lib/viewedStories"
import MangoBiteCard from "@/components/short-stories/MangoBiteCard"
import ShortStoriesOverlay from "@/components/short-stories/ShortStoriesOverlay"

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
              Mango Bite
            </h2>
          </div>
          <Link href="/mango-bites"
            className="text-xs font-bold tracking-wide uppercase hover:opacity-70 transition-opacity"
            style={{ color: "var(--accent)" }}>
            See all →
          </Link>
        </div>

        <div className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory pr-4 pb-2">
          {stories.map((story) => (
            <MangoBiteCard
              key={story.id}
              story={story}
              onClick={(e) => handleStoryClick(e, story.slug)}
            />
          ))}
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
