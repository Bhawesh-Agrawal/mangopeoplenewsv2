"use client"

import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, CheckCircle, AlertTriangle, ChevronDown } from "lucide-react"
import ShortStoryCardMobile from "./ShortStoryCardMobile"
import ShortStoryCardDesktop from "./ShortStoryCardDesktop"
import { getPublicShortStories, type PublicShortStory } from "@/lib/api/shortStoriesPublic"
import { getViewedStoryIds, markStoryAsViewed } from "@/lib/viewedStories"

type FeedPhase = "fresh" | "older"

interface ShortStoriesFeedProps {
  initialStories: PublicShortStory[]
  initialHasMore: boolean
  initialError?: string | null
  startSlug?: string | null
  hideExternalLink?: boolean
}

const PREFETCH_TRIGGER = 8
const BATCH_SIZE = 10

function sortStoriesByViewed(stories: PublicShortStory[], viewedIds: string[]): PublicShortStory[] {
  const viewedSet = new Set(viewedIds)
  return [...stories.filter(s => !viewedSet.has(s.id)), ...stories.filter(s => viewedSet.has(s.id))]
}

export default function ShortStoriesFeed({ initialStories, initialHasMore, initialError, startSlug, hideExternalLink }: ShortStoriesFeedProps) {
  const router = useRouter()

  const viewedIdsRef = useRef<string[]>([])
  const freshStoryIdsRef = useRef<Set<string>>(new Set())
  const [stories, setStories] = useState<PublicShortStory[]>(() => {
    const viewed = getViewedStoryIds()
    viewedIdsRef.current = viewed
    return sortStoriesByViewed(initialStories, viewed)
  })
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(initialError ?? null)
  const [phase, setPhase] = useState<FeedPhase>("fresh")

  const isFetching = useRef(false)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const activeIndexRef = useRef(0)
  const touchStartRef = useRef<number | null>(null)

  useEffect(() => {
    initialStories.forEach(s => freshStoryIdsRef.current.add(s.id))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /* Sync --vh CSS var with visualViewport for stable 100dvh on iOS Safari.
     Use useLayoutEffect so it runs before child card measurements. */
  useLayoutEffect(() => {
    const setVH = () => {
      const vh = window.visualViewport?.height ?? window.innerHeight
      document.documentElement.style.setProperty("--vh", `${vh}px`)
    }
    setVH()
    window.visualViewport?.addEventListener("resize", setVH)
    return () => window.visualViewport?.removeEventListener("resize", setVH)
  }, [])

  const allStoriesViewed = stories.length > 0 && stories.every(s => viewedIdsRef.current.includes(s.id))
  const isDone = !hasMore && allStoriesViewed && stories.length > 0

  const markCurrentAsViewed = useCallback((index: number) => {
    const story = stories[index]
    if (!story) return
    if (!viewedIdsRef.current.includes(story.id)) {
      markStoryAsViewed(story.id)
      viewedIdsRef.current = [story.id, ...viewedIdsRef.current]
    }
  }, [stories])

  const retry = useCallback(async () => {
    setError(null)
    setLoadingMore(true)
    try {
      const res = await getPublicShortStories(1, BATCH_SIZE, { days: 7 })
      if (res.success) {
        setStories(sortStoriesByViewed(res.data, viewedIdsRef.current))
        setPage(1)
        setHasMore(res.pagination.hasNextPage)
      } else {
        setError("Failed to load stories")
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load stories")
    } finally {
      setLoadingMore(false)
    }
  }, [])

  const loadMore = useCallback(async () => {
    if (isFetching.current || !hasMore) return
    isFetching.current = true
    setLoadingMore(true)
    try {
      const nextPage = page + 1
      const opts: { days?: number; exclude?: string[] } = {}
      if (phase === "fresh") {
        opts.days = 7
      } else {
        opts.exclude = Array.from(freshStoryIdsRef.current)
      }

      const res = await getPublicShortStories(nextPage, BATCH_SIZE, opts)
      if (res.success && res.data.length > 0) {
        setStories(prev => {
          const existingIds = new Set(prev.map(s => s.id))
          const newStories = res.data.filter(s => !existingIds.has(s.id))
          if (newStories.length === 0) return prev
          if (phase === "fresh") {
            newStories.forEach(s => freshStoryIdsRef.current.add(s.id))
          }
          return [...prev, ...newStories]
        })
        setPage(nextPage)
        setHasMore(res.pagination.hasNextPage)
      } else {
        setHasMore(false)
      }
    } catch {
      setHasMore(false)
    } finally {
      setLoadingMore(false)
      isFetching.current = false
    }
  }, [page, hasMore, phase])

  const transitionToOlder = useCallback(() => {
    setPhase("older")
    setPage(0)
    setHasMore(true)
    isFetching.current = false
  }, [])

  useEffect(() => {
    activeIndexRef.current = activeIndex
  }, [activeIndex])

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    const handleScroll = () => {
      const scrollTop = container.scrollTop
      const windowHeight = container.clientHeight
      const newIndex = Math.round(scrollTop / windowHeight)
      if (newIndex !== activeIndexRef.current) {
        setActiveIndex(newIndex)
        activeIndexRef.current = newIndex
        if (newIndex < stories.length) {
          markCurrentAsViewed(newIndex)
        }
      }
    }

    container.addEventListener("scroll", handleScroll, { passive: true })
    return () => container.removeEventListener("scroll", handleScroll)
  }, [markCurrentAsViewed, stories.length]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (activeIndex >= stories.length) return
    if (activeIndex >= PREFETCH_TRIGGER - 1 && hasMore && !isFetching.current) {
      loadMore()
    }
  }, [activeIndex, stories.length, hasMore, loadMore])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !isFetching.current) {
          loadMore()
        }
      },
      { rootMargin: "400px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loadingMore, loadMore])

  // Scroll to starting story if startSlug is provided
  useEffect(() => {
    if (!startSlug || stories.length === 0) return
    const container = scrollContainerRef.current
    if (!container) return

    const startIndex = stories.findIndex((s) => s.slug === startSlug)
    if (startIndex > 0) {
      const windowHeight = container.clientHeight
      container.scrollTop = startIndex * windowHeight
      setActiveIndex(startIndex)
      activeIndexRef.current = startIndex
    }
  }, [startSlug, stories])

  const isEmpty = stories.length === 0 && !loadingMore

  return (
    <>
      {/* ── Mobile: snap-scroll feed ──────────────────────── */}
      <div
        ref={scrollContainerRef}
        className="md:hidden w-full overflow-y-auto snap-y snap-mandatory overscroll-contain"
        style={{ height: "var(--vh)" }}
      >
        {/* Error or empty state — full-screen card */}
        {(error || isEmpty) && (
          <div
            className="w-full relative flex flex-col items-center justify-center snap-start px-6"
            style={{ height: "var(--vh)", background: "var(--bg-surface)", scrollSnapStop: "always" }}
          >
            <button
              onClick={() => router.back()}
              className="absolute top-4 left-4 z-10 w-10 h-10 flex items-center justify-center rounded-full transition-opacity active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                background: "rgba(0,0,0,0.45)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
              aria-label="Go back"
            >
              <ArrowLeft size={20} color="#fff" />
            </button>
            {error ? (
              <>
                <AlertTriangle size={48} style={{ color: "var(--breaking)" }} />
                <p className="text-lg font-semibold mt-4" style={{ color: "var(--text-primary)" }}>
                  Something went wrong
                </p>
                <p className="text-sm mt-1 text-center" style={{ color: "var(--text-muted)" }}>
                  {error}
                </p>
                <button
                  onClick={retry}
                  className="mt-6 px-6 py-2.5 rounded-xl text-sm font-bold btn-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
                >
                  Try again
                </button>
              </>
            ) : (
              <>
                <CheckCircle size={48} style={{ color: "var(--text-muted)" }} />
                <p className="text-lg font-semibold mt-4" style={{ color: "var(--text-primary)" }}>
                  No stories yet
                </p>
                <p className="text-sm mt-1 text-center" style={{ color: "var(--text-muted)" }}>
                  Check back later for fresh stories
                </p>
              </>
            )}
          </div>
        )}

        {stories.map((story) => (
          <ShortStoryCardMobile key={story.id} story={story} hideExternalLink={hideExternalLink} />
        ))}

        {/* Done card — fresh phase: transition to older stories */}
        {!error && !isEmpty && isDone && phase === "fresh" && (
          <div
            className="w-full relative flex flex-col items-center justify-center snap-start"
            style={{ height: "var(--vh)", background: "var(--bg-surface)", scrollSnapStop: "always" }}
            onTouchStart={(e) => { touchStartRef.current = e.touches[0].clientY }}
            onTouchEnd={(e) => {
              const deltaY = (touchStartRef.current ?? 0) - e.changedTouches[0].clientY
              if (deltaY > 50) {
                transitionToOlder()
              }
            }}
          >
            <button
              onClick={() => router.back()}
              className="absolute top-4 left-4 z-10 w-10 h-10 flex items-center justify-center rounded-full transition-opacity active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                background: "rgba(0,0,0,0.45)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
              aria-label="Go back"
            >
              <ArrowLeft size={20} color="#fff" />
            </button>
            <CheckCircle size={48} style={{ color: "var(--positive)" }} />
            <p className="text-lg font-semibold mt-4" style={{ color: "var(--text-primary)" }}>
              You&apos;ve seen all the latest stories
            </p>
            <p className="text-sm mt-2 text-center" style={{ color: "var(--text-faint)" }}>
              Swipe up to explore more
            </p>
            <div className="mt-3 animate-bounce">
              <ChevronDown size={24} style={{ color: "var(--text-faint)" }} />
            </div>
          </div>
        )}

        {/* Done card — older phase: all stories seen */}
        {!error && !isEmpty && isDone && phase === "older" && (
          <div
            className="w-full relative flex flex-col items-center justify-center snap-start"
            style={{ height: "var(--vh)", background: "var(--bg-surface)", scrollSnapStop: "always" }}
          >
            <button
              onClick={() => router.back()}
              className="absolute top-4 left-4 z-10 w-10 h-10 flex items-center justify-center rounded-full transition-opacity active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                background: "rgba(0,0,0,0.45)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
              aria-label="Go back"
            >
              <ArrowLeft size={20} color="#fff" />
            </button>
            <CheckCircle size={48} style={{ color: "var(--positive)" }} />
            <p className="text-lg font-semibold mt-4" style={{ color: "var(--text-primary)" }}>
              You&apos;ve seen all stories
            </p>
            <p className="text-sm mt-2 text-center" style={{ color: "var(--text-faint)" }}>
              Check back later for fresh stories
            </p>
          </div>
        )}

        {/* Loading indicator */}
        {loadingMore && (
          <div
            className="w-full flex items-center justify-center py-8 snap-start"
            style={{ height: "var(--vh)", scrollSnapStop: "always" }}
          >
            <div className="h-6 w-6 rounded-full border-2 animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--accent)" }} />
          </div>
        )}
      </div>

      {/* ── Desktop: vertical list ─────────────────────────── */}
      <div className="hidden md:block page-container py-8">
        <div className="pb-5 mb-6" style={{ borderBottom: "3px solid var(--text-primary)" }}>
          <span className="text-xs font-bold uppercase tracking-widest block mb-1" style={{ color: "var(--accent)" }}>
            Fresh Stories
          </span>
          <h1
            className="font-bold leading-none"
            style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}
          >
            Mango Bites
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Bite-sized news, sorted by newest first
          </p>
        </div>

        <div>
          {stories.map((story) => (
            <ShortStoryCardDesktop key={story.id} story={story} />
          ))}
        </div>

        {/* Error or empty state */}
        {error && (
          <div className="flex flex-col items-center py-12">
            <AlertTriangle size={36} style={{ color: "var(--breaking)" }} />
            <p className="text-base font-semibold mt-3" style={{ color: "var(--text-primary)" }}>
              Something went wrong
            </p>
            <p className="text-sm mt-1 text-center" style={{ color: "var(--text-muted)" }}>
              {error}
            </p>
            <button
              onClick={retry}
              className="mt-4 px-6 py-2.5 rounded-xl text-sm font-bold btn-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {!error && isEmpty && (
          <div className="flex flex-col items-center py-12">
            <CheckCircle size={36} style={{ color: "var(--text-muted)" }} />
            <p className="text-base font-semibold mt-3" style={{ color: "var(--text-primary)" }}>
              No stories yet
            </p>
            <p className="text-sm mt-1 text-center" style={{ color: "var(--text-muted)" }}>
              Check back later for fresh stories
            </p>
          </div>
        )}

        <div ref={sentinelRef} className="h-1" />

        {loadingMore && (
          <div className="flex justify-center py-8">
            <div className="h-6 w-6 rounded-full border-2 animate-spin" style={{ borderColor: "var(--border)", borderTopColor: "var(--accent)" }} />
          </div>
        )}

        {/* Desktop: fresh phase done → transition to older */}
        {isDone && phase === "fresh" && !error && (
          <div
            className="flex flex-col items-center py-12 cursor-pointer"
            onClick={transitionToOlder}
          >
            <CheckCircle size={36} style={{ color: "var(--positive)" }} />
            <p className="text-base font-semibold mt-3" style={{ color: "var(--text-primary)" }}>
              You&apos;ve seen all the latest stories
            </p>
            <p className="text-sm mt-2 text-center" style={{ color: "var(--text-faint)" }}>
              Click to explore older stories
            </p>
            <div className="mt-3 animate-bounce">
              <ChevronDown size={20} style={{ color: "var(--text-faint)" }} />
            </div>
          </div>
        )}

        {/* Desktop: older phase done */}
        {isDone && phase === "older" && !error && (
          <div className="flex flex-col items-center py-12">
            <CheckCircle size={36} style={{ color: "var(--positive)" }} />
            <p className="text-base font-semibold mt-3" style={{ color: "var(--text-primary)" }}>
              You&apos;ve seen all stories
            </p>
            <p className="text-sm mt-2 text-center" style={{ color: "var(--text-faint)" }}>
              Check back later for fresh stories
            </p>
          </div>
        )}
      </div>
    </>
  )
}
