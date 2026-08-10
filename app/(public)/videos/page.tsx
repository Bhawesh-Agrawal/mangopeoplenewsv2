"use client"

import { useState, useEffect, useRef, useCallback, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Video, Search, X } from "lucide-react"
import { getVideoArticles } from "@/lib/api/videos"
import { getCategories } from "@/lib/api/categories"
import type { VideoArticle, Category } from "@/lib/types"
import VideoCard from "@/components/video/VideoCard"

const LIMIT = 20

function dateLabel(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  const yest = new Date(today); yest.setDate(yest.getDate() - 1)
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  if (sameDay(d, today)) return "Today"
  if (sameDay(d, yest)) return "Yesterday"
  const daysAgo = Math.floor((today.getTime() - d.getTime()) / 86_400_000)
  if (daysAgo < 7) return d.toLocaleDateString("en-IN", { weekday: "long" })
  if (daysAgo < 30) return `${Math.floor(daysAgo / 7)} week${Math.floor(daysAgo / 7) > 1 ? "s" : ""} ago`
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" })
}

function groupByDate(videos: VideoArticle[]): Map<string, VideoArticle[]> {
  const groups = new Map<string, VideoArticle[]>()
  for (const v of videos) {
    const label = dateLabel(v.published_at)
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label)!.push(v)
  }
  return groups
}

function DateGroup({ label, videos }: { label: string; videos: VideoArticle[] }) {
  return (
    <div className="mb-2">
      <div className="flex items-center gap-3 py-3 sticky top-[105px] z-10" style={{ background: "var(--bg)" }}>
        <span className="text-xs font-bold uppercase tracking-widest flex-shrink-0" style={{ color: "var(--text-muted)" }}>
          {label}
        </span>
        <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.map(video => <VideoCard key={video.id} video={video} size="normal" />)}
      </div>
    </div>
  )
}

export default function VideosPage() {
  return <Suspense><VideosContent /></Suspense>
}

function VideosContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [videos, setVideos] = useState<VideoArticle[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState(searchParams?.get("q") ?? "")
  const [activeCategory, setActiveCategory] = useState(searchParams?.get("category") ?? "")

  const sentinelRef = useRef<HTMLDivElement>(null)
  const isFetching = useRef(false)

  useEffect(() => {
    getCategories().then(res => setCategories(res.data ?? [])).catch(() => {})
  }, [])

  useEffect(() => {
    const params = new URLSearchParams()
    if (query) params.set("q", query)
    if (activeCategory) params.set("category", activeCategory)
    const str = params.toString()
    router.replace(`/videos${str ? `?${str}` : ""}`, { scroll: false })
  }, [query, activeCategory])

  const load = useCallback(async (pg: number, append: boolean) => {
    if (isFetching.current) return
    isFetching.current = true
    if (pg === 1) setLoading(true)
    else setLoadingMore(true)
    try {
      const res = await getVideoArticles({
        page: pg, limit: LIMIT,
        search: query || undefined,
        category: activeCategory || undefined,
      })
      const incoming: VideoArticle[] = res.data ?? []
      if (incoming.length === 0 && pg === 1) {
        setVideos([]); setHasMore(false)
      } else {
        setVideos(prev => append ? [...prev, ...incoming] : incoming)
        setHasMore(incoming.length === LIMIT)
        setPage(pg)
      }
    } catch {
      if (!append) setVideos([])
      setHasMore(false)
    } finally {
      setLoading(false); setLoadingMore(false)
      isFetching.current = false
    }
  }, [query, activeCategory])

  useEffect(() => {
    setVideos([]); setPage(1); setHasMore(true)
    load(1, false)
  }, [query, activeCategory])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          load(page + 1, true)
        }
      },
      { rootMargin: "400px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loadingMore, loading, page, load])

  const grouped = groupByDate(videos)

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <div className="page-container py-8">
        <div className="pb-5 mb-6" style={{ borderBottom: "3px solid var(--text-primary)" }}>
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Video size={20} style={{ color: "var(--accent)" }} />
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                  Mango Lens Library
                </span>
              </div>
              <h1 className="font-bold leading-none"
                style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                All Mango Lens
              </h1>
            </div>
            <div className="flex items-center gap-2 rounded-xl px-4"
              style={{ height: "40px", background: "var(--bg-surface)", border: "1px solid var(--border)", minWidth: "220px" }}>
              <Search size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
              <input value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search videos…"
                className="flex-1 text-sm outline-none bg-transparent"
                style={{ color: "var(--text-primary)" }} autoComplete="off" />
              {query && (
                <button onClick={() => setQuery("")}
                  className="transition-opacity hover:opacity-60 flex-shrink-0" style={{ color: "var(--text-muted)" }}>
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-6">
            <button onClick={() => setActiveCategory("")}
              className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150"
              style={{
                background: !activeCategory ? "var(--text-primary)" : "var(--bg-surface)",
                color: !activeCategory ? "var(--bg)" : "var(--text-muted)",
                border: `1px solid ${!activeCategory ? "var(--text-primary)" : "var(--border)"}`,
              }}>
              All
            </button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setActiveCategory(activeCategory === cat.slug ? "" : cat.slug)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150"
                style={{
                  background: activeCategory === cat.slug ? (cat.color ?? "var(--accent)") : "var(--bg-surface)",
                  color: activeCategory === cat.slug ? "#ffffff" : "var(--text-muted)",
                  border: `1px solid ${activeCategory === cat.slug ? (cat.color ?? "var(--accent)") : "var(--border)"}`,
                }}>
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i}>
                <div className="skeleton rounded-xl mb-3" style={{ aspectRatio: "16/9" }} />
                <div className="skeleton h-4 w-3/4 rounded mb-2" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
            ))}
          </div>
        )}

        {!loading && (
          <>
            {videos.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-4xl mb-4">🎬</p>
                <p className="text-base font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                  No videos found
                </p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Try different keywords or remove the category filter.
                </p>
              </div>
            ) : (
              <div>
                {Array.from(grouped.entries()).map(([label, group]) => (
                  <DateGroup key={label} label={label} videos={group} />
                ))}
              </div>
            )}

            <div ref={sentinelRef} className="h-1" />

            {loadingMore && (
              <div className="flex justify-center py-8">
                <div className="animate-spin"
                  style={{ width: "22px", height: "22px", border: "2px solid var(--border)", borderTop: "2px solid var(--accent)", borderRadius: "50%" }} />
              </div>
            )}

            {!hasMore && videos.length > 0 && (
              <div className="flex items-center gap-4 py-10" style={{ color: "var(--text-muted)" }}>
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
                <span className="text-xs uppercase tracking-widest font-semibold">End of videos</span>
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
