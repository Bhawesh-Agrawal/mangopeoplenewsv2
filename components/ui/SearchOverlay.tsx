"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Search, X, TrendingUp, ArrowRight } from "lucide-react"
import { getArticles } from "@/lib/api/articles"
import { getPublicShortStories } from "@/lib/api/shortStoriesPublic"
import { getVideoArticles } from "@/lib/api/videos"
import type { Article, VideoArticle } from "@/lib/types"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"
import { timeAgo } from "@/lib/utils"
import { getVideoThumbnail } from "@/lib/videoUtils"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"
import { useFocusTrap } from "@/hooks/useFocusTrap"

function useDebounce<T>(value: T, delay: number): T {
  const [dv, setDv] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDv(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return dv
}

interface Props {
  open: boolean
  onClose: () => void
}

const POPULAR = ["Markets", "Budget", "RBI", "Sensex", "Startups", "IPO"]

export default function SearchOverlay({ open, onClose }: Props) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  useFocusTrap(open, overlayRef, triggerRef)

  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Article[]>([])
  const [mangoBites, setMangoBites] = useState<PublicShortStory[]>([])
  const [videos, setVideos] = useState<VideoArticle[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const debouncedQuery = useDebounce(query.trim(), 350)

  useEffect(() => {
    if (open) {
      triggerRef.current = document.activeElement as HTMLElement
      document.body.style.overflow = "hidden"
      requestAnimationFrame(() => setTimeout(() => inputRef.current?.focus(), 80))
    } else {
      document.body.style.overflow = ""
      setQuery("")
      setResults([])
      setMangoBites([])
      setVideos([])
      setSearched(false)
      setLoading(false)
    }
    return () => { document.body.style.overflow = "" }
  }, [open])

  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  }, [open, onClose])

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([])
      setMangoBites([])
      setVideos([])
      setSearched(false)
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    Promise.all([
      getArticles({ search: debouncedQuery, limit: 6 }).catch(() => ({ data: [] as Article[] })),
      getPublicShortStories(1, 3, { search: debouncedQuery }).catch(() => ({ data: [] as PublicShortStory[] })),
      getVideoArticles({ search: debouncedQuery, limit: 4 }).catch(() => ({ data: [] as VideoArticle[] })),
    ])
      .then(([articlesRes, bitesRes, videosRes]) => {
        if (!cancelled) {
          setResults(articlesRes.data ?? [])
          setMangoBites(bitesRes.data ?? [])
          setVideos(videosRes.data ?? [])
          setSearched(true)
        }
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [debouncedQuery])

  const goToArticle = useCallback((slug: string) => {
    onClose()
    router.push(`/article/${slug}`)
  }, [router, onClose])

  const goToMangoBite = useCallback((slug: string) => {
    onClose()
    router.push(`/mango-bite/${slug}`)
  }, [router, onClose])

  const goToVideo = useCallback((slug: string) => {
    onClose()
    router.push(`/video/${slug}`)
  }, [router, onClose])

  const goToSearch = useCallback((term?: string) => {
    const q = (term ?? query).trim()
    if (!q) return
    onClose()
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }, [query, router, onClose])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    goToSearch()
  }

  if (!open) return null

  return (
    <div ref={overlayRef} tabIndex={-1}>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[200]"
        style={{
          background: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          animation: "srchFade 120ms ease both",
        }}
      />

      <div
        className="sm:hidden fixed left-0 right-0 top-0 z-[201] flex flex-col"
        style={{
          height: "100dvh",
          maxHeight: "100dvh",
          background: "var(--bg-surface)",
          borderRadius: "0 0 24px 24px",
          borderBottom: "1px solid var(--border)",
          boxShadow: "0 8px 48px rgba(0,0,0,0.22)",
          animation: "srchSlideDown 180ms cubic-bezier(0.16, 1, 0.3, 1) both",
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        <div className="flex items-center gap-3 px-4 flex-shrink-0" style={{ height: "64px", borderBottom: "1px solid var(--border)" }}>
          <button
            type="button"
            onClick={onClose}
            className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl transition-colors hover:bg-[var(--bg-subtle)]"
            style={{ color: "var(--text-muted)" }}
            aria-label="Close search"
          >
            <X size={20} />
          </button>
          <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-3 rounded-2xl px-4" style={{ height: "44px", background: "var(--bg)", border: "1px solid var(--border)" }}>
            {loading ? <Spinner size={16} /> : <Search size={16} style={{ color: "var(--text-muted)", flexShrink: 0 }} />}
            <label htmlFor="search-input-mobile" className="sr-only">Search articles</label>
            <input
              id="search-input-mobile"
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search news, topics, markets…"
              className="flex-1 text-base outline-none bg-transparent"
              style={{ color: "var(--text-primary)" }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="search"
            />
            {query && (
              <button type="button" onClick={() => { setQuery(""); inputRef.current?.focus() }} className="flex-shrink-0 p-0.5 transition-opacity hover:opacity-60" style={{ color: "var(--text-muted)" }} aria-label="Clear">
                <X size={15} />
              </button>
            )}
          </form>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-8" style={{ minHeight: 0 }}>
          <Results query={query} debouncedQuery={debouncedQuery} results={results} mangoBites={mangoBites} videos={videos} loading={loading} searched={searched} onArticleClick={goToArticle} onMangoBiteClick={goToMangoBite} onVideoClick={goToVideo} onTermClick={goToSearch} onViewAll={() => goToSearch()} />
        </div>
      </div>

      <div className="hidden sm:flex fixed inset-0 z-[201] items-start justify-center pt-[8vh] px-4" style={{ pointerEvents: "none" }}>
        <div
          className="w-full max-w-[640px] overflow-hidden"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: "16px",
            boxShadow: "0 24px 80px rgba(0,0,0,0.22)",
            animation: "srchDropDown 150ms cubic-bezier(0.16,1,0.3,1) both",
            pointerEvents: "auto",
          }}
        >
          <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5" style={{ height: "60px", borderBottom: "1px solid var(--border)" }}>
            {loading ? <Spinner size={18} /> : <Search size={18} style={{ color: "var(--text-muted)", flexShrink: 0 }} />}
            <label htmlFor="search-input-desktop" className="sr-only">Search articles</label>
            <input id="search-input-desktop" ref={inputRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search articles, topics, keywords…" className="flex-1 text-base outline-none bg-transparent" style={{ color: "var(--text-primary)" }} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
            {query ? (
              <button type="button" onClick={() => { setQuery(""); inputRef.current?.focus() }} className="p-1.5 rounded-lg transition-opacity hover:opacity-60 flex-shrink-0" style={{ color: "var(--text-muted)" }} aria-label="Clear">
                <X size={16} />
              </button>
            ) : (
              <kbd className="flex items-center px-2 py-1 rounded text-xs flex-shrink-0" style={{ background: "var(--bg-subtle)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                Esc
              </kbd>
            )}
          </form>
          <div style={{ maxHeight: "440px", overflowY: "auto" }}>
            <Results query={query} debouncedQuery={debouncedQuery} results={results} mangoBites={mangoBites} videos={videos} loading={loading} searched={searched} onArticleClick={goToArticle} onMangoBiteClick={goToMangoBite} onVideoClick={goToVideo} onTermClick={goToSearch} onViewAll={() => goToSearch()} desktop />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes srchFade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes srchSlideDown { from { opacity: 0.4; transform: translateY(-100%) } to { opacity: 1; transform: translateY(0) } }
        @keyframes srchDropDown { from { opacity: 0; transform: translateY(-10px) scale(0.98) } to { opacity: 1; transform: translateY(0) scale(1) } }
      `}</style>
    </div>
  )
}

function Results({
  query, debouncedQuery, results, mangoBites, videos, loading, searched,
  onArticleClick, onMangoBiteClick, onVideoClick, onTermClick, onViewAll, desktop = false,
}: {
  query: string
  debouncedQuery: string
  results: Article[]
  mangoBites: PublicShortStory[]
  videos: VideoArticle[]
  loading: boolean
  searched: boolean
  onArticleClick: (slug: string) => void
  onMangoBiteClick: (slug: string) => void
  onVideoClick: (slug: string) => void
  onTermClick: (term: string) => void
  onViewAll: () => void
  desktop?: boolean
}) {
  const pad = desktop ? "p-3" : "py-3"
  const hasResults = results.length > 0 || mangoBites.length > 0 || videos.length > 0

  if (!query || query.trim().length < 2) {
    return (
      <div className={pad}>
        <SectionLabel>Popular searches</SectionLabel>
        {POPULAR.map(term => (
          <button key={term} type="button" onClick={() => onTermClick(term)} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-colors hover:bg-[var(--bg-subtle)]">
            <TrendingUp size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{term}</span>
          </button>
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className={`${pad} space-y-1`}>
        <SectionLabel>Searching…</SectionLabel>
        {[1, 2, 3].map(n => (
          <div key={n} className="flex gap-3 px-3 py-3">
            <div className="skeleton rounded-lg flex-shrink-0" style={{ width: "56px", height: "44px" }} />
            <div className="flex-1 space-y-2 py-1">
              <div className="skeleton h-3 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (searched && !hasResults) {
    return (
      <div className={`${pad} px-3 py-5`}>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          No results for <strong style={{ color: "var(--text-primary)" }}>"{debouncedQuery}"</strong>. Try different keywords.
        </p>
      </div>
    )
  }

  if (!hasResults) return null

  return (
    <div className={pad}>
      {results.length > 0 && (
        <>
          <SectionLabel>Articles</SectionLabel>
          {results.map(article => (
            <button key={article.id} type="button" onClick={() => onArticleClick(article.slug)} className="w-full flex items-start gap-3 px-3 py-3 rounded-xl text-left transition-colors hover:bg-[var(--bg-subtle)]">
              <div className="flex-shrink-0 rounded-lg overflow-hidden"
                style={{ width: "56px", aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
                {article.cover_image && (
                  <ArticleCoverImage
                    src={article.cover_image}
                    alt=""
                    crop={article.cover_crop ?? null}
                    cloudW={112}
                    cloudH={63}
                    noHover
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                {article.category_name && (
                  <span className="text-[10px] font-bold uppercase tracking-wider block mb-0.5" style={{ color: article.category_color ?? "var(--accent)" }}>
                    {article.category_name}
                  </span>
                )}
                <p className="text-sm font-medium leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>
                  {article.title}
                </p>
                <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                  {timeAgo(article.published_at)}
                </p>
              </div>
            </button>
          ))}
        </>
      )}
      {mangoBites.length > 0 && (
        <>
          <SectionLabel>Mango Bites</SectionLabel>
          {mangoBites.filter(s => s.slug).map(story => (
            <button key={story.id} type="button" onClick={() => onMangoBiteClick(story.slug!)} className="w-full flex items-start gap-3 px-3 py-3 rounded-xl text-left transition-colors hover:bg-[var(--bg-subtle)]">
              <div className="flex-shrink-0 rounded-lg overflow-hidden"
                style={{ width: "56px", aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
                {story.hero_image_url && (
                  <img src={story.hero_image_url} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider block mb-0.5" style={{ color: "var(--accent)" }}>
                  {story.source_domain}
                </span>
                <p className="text-sm font-medium leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>
                  {story.title}
                </p>
                <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                  {timeAgo(story.created_at)}
                </p>
              </div>
            </button>
          ))}
        </>
      )}
      {videos.length > 0 && (
        <>
          <SectionLabel>Mango Lens</SectionLabel>
          {videos.map(video => (
            <button key={video.id} type="button" onClick={() => onVideoClick(video.slug)} className="w-full flex items-start gap-3 px-3 py-3 rounded-xl text-left transition-colors hover:bg-[var(--bg-subtle)]">
              <div className="flex-shrink-0 rounded-lg overflow-hidden relative"
                style={{ width: "56px", aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
                {(video.cover_image || getVideoThumbnail(video.video_url, video.video_provider)) ? (
                  <img src={video.cover_image || getVideoThumbnail(video.video_url, video.video_provider) || undefined} alt="" className="w-full h-full object-cover" />
                ) : null}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(200,130,10,0.9)", color: "#fff" }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21" /></svg>
                  </div>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider block mb-0.5" style={{ color: video.category_color ?? "var(--accent)" }}>
                  {video.category_name}
                </span>
                <p className="text-sm font-medium leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>
                  {video.title}
                </p>
                <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                  {timeAgo(video.published_at)}
                </p>
              </div>
            </button>
          ))}
        </>
      )}
      <button type="button" onClick={onViewAll} className="w-full flex items-center justify-between px-3 py-3 mt-1 rounded-xl transition-colors hover:bg-[var(--bg-subtle)]">
        <span className="text-sm font-semibold" style={{ color: "var(--accent)" }}>
          See all results for "{debouncedQuery}"
        </span>
        <ArrowRight size={14} style={{ color: "var(--accent)", flexShrink: 0 }} />
      </button>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-widest px-3 pb-1 pt-2" style={{ color: "var(--text-muted)" }}>
      {children}
    </p>
  )
}

function Spinner({ size = 18 }: { size?: number }) {
  return (
    <div
      className="animate-spin flex-shrink-0"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        border: "2px solid var(--border)",
        borderTop: "2px solid var(--accent)",
        borderRadius: "50%",
      }}
    />
  )
}
