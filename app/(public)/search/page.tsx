"use client"

import { useState, useEffect, useRef, useCallback, Suspense } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams, useRouter } from "next/navigation"
import { Search, X, Clock, SlidersHorizontal } from "lucide-react"
import { getArticles } from "@/lib/api/articles"
import { getPublicShortStories } from "@/lib/api/shortStoriesPublic"
import { getVideoArticles } from "@/lib/api/videos"
import { getCategories } from "@/lib/api/categories"
import type { Article, Category, VideoArticle } from "@/lib/types"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"
import { cloudinaryCropUrl, timeAgo } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"

const LIMIT = 12

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function LoadingSpinner({ size = 18 }: { size?: number }) {
  return (
    <div className="animate-spin flex-shrink-0"
      style={{ width: `${size}px`, height: `${size}px`, border: "2px solid var(--border)", borderTop: "2px solid var(--accent)", borderRadius: "50%" }} />
  )
}

function ArticleCard({ article }: { article: Article }) {
  const styles = applyCropStyle(article.cover_crop ?? null)
  const crop = article.cover_crop ?? null
  const hasCropZoom = (crop?.zoom ?? 1) > 1
  return (
    <Link href={`/article/${article.slug}`}
      className="group flex flex-col rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
      {article.cover_image ? (
        <ArticleCoverImage
          src={article.cover_image}
          alt={article.title}
          crop={article.cover_crop ?? null}
          cloudW={1280}
          cloudH={720}
          sizes="(max-width: 768px) 100vw, 384px"
        />
      ) : (
        <div className="flex-shrink-0 flex items-center justify-center"
          style={{ aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
          <span className="text-3xl opacity-20">📰</span>
        </div>
      )}
      <div className="flex flex-col flex-1 p-5">
        {article.category_name && (
          <span className="text-[10px] font-bold uppercase tracking-wider mb-2 block"
            style={{ color: article.category_color ?? "var(--accent)" }}>
            {article.category_name}
          </span>
        )}
        <h2 className="text-base font-semibold leading-snug line-clamp-2 mb-3 transition-colors group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}>
          {article.title}
        </h2>
        {article.excerpt && (
          <p className="text-sm leading-relaxed line-clamp-2 mb-4 flex-1" style={{ color: "var(--text-muted)" }}>
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center gap-4 text-[11px] pt-3 mt-auto"
          style={{ color: "var(--text-muted)", borderTop: "1px solid var(--border)" }}>
          <span className="flex items-center gap-1"><Clock size={11} />{timeAgo(article.published_at)}</span>
          {article.reading_time && <span>{article.reading_time} min read</span>}
        </div>
      </div>
    </Link>
  )
}

function ArticleCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <div className="skeleton" style={{ aspectRatio: "16/9", width: "100%" }} />
      <div className="p-5 space-y-3">
        <div className="skeleton h-2.5 w-16 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded mt-4" />
      </div>
    </div>
  )
}

function MangoBiteCard({ story }: { story: PublicShortStory }) {
  if (!story.slug) return null
  return (
    <Link href={`/mango-bite/${story.slug}`}
      className="group flex flex-col rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
      {story.hero_image_url ? (
        <img src={story.hero_image_url} alt={story.title}
          className="w-full object-cover" style={{ aspectRatio: "16/9" }} />
      ) : (
        <div className="flex-shrink-0 flex items-center justify-center"
          style={{ aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
          <span className="text-3xl opacity-20">🥭</span>
        </div>
      )}
      <div className="flex flex-col flex-1 p-5">
        <span className="text-[10px] font-bold uppercase tracking-wider mb-2 block"
          style={{ color: "var(--accent)" }}>
          Mango Bites · {story.source_domain}
        </span>
        <h2 className="text-base font-semibold leading-snug line-clamp-2 mb-3 transition-colors group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}>
          {story.title}
        </h2>
        {story.short_story_content && (
          <p className="text-sm leading-relaxed line-clamp-2 mb-4 flex-1" style={{ color: "var(--text-muted)" }}>
            {/<[a-z][\s\S]*>/i.test(story.short_story_content)
              ? story.short_story_content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").slice(0, 120)
              : story.short_story_content.split("•")[1]?.trim() || story.short_story_content.slice(0, 120)}
          </p>
        )}
        <div className="flex items-center gap-4 text-[11px] pt-3 mt-auto"
          style={{ color: "var(--text-muted)", borderTop: "1px solid var(--border)" }}>
          <span className="flex items-center gap-1"><Clock size={11} />{timeAgo(story.created_at)}</span>
        </div>
      </div>
    </Link>
  )
}

function IdleState() {
  const suggestions = ["Markets", "RBI policy", "Budget 2025", "Sensex", "Startups", "IPO"]
  return (
    <div className="py-8">
      <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>
        Popular searches
      </p>
      <div className="flex flex-wrap gap-2">
        {suggestions.map(term => (
          <Link key={term} href={`/search?q=${encodeURIComponent(term)}`}
            className="px-4 py-2 rounded-full text-sm font-medium transition-opacity hover:opacity-70"
            style={{ background: "var(--bg-surface)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
            {term}
          </Link>
        ))}
      </div>
    </div>
  )
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="py-16 text-center">
      <p className="text-4xl mb-4">🔍</p>
      <h2 className="text-xl font-semibold mb-2" style={{ color: "var(--text-primary)" }}>No results found</h2>
      <p className="text-base max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
        {query
          ? <>Nothing matched <strong>&quot;{query}&quot;</strong>. Try broader keywords or check the spelling.</>
          : "Select a category above to browse articles."
        }
      </p>
    </div>
  )
}

export default function SearchPage() {
  return <Suspense><SearchContent /></Suspense>
}

function SearchContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  const initialQ = searchParams?.get("q") ?? ""
  const initialCategory = searchParams?.get("category") ?? ""

  const [inputValue, setInputValue] = useState(initialQ)
  const [activeCategory, setActiveCategory] = useState(initialCategory)
  const [articles, setArticles] = useState<Article[]>([])
  const [mangoBites, setMangoBites] = useState<PublicShortStory[]>([])
  const [videos, setVideos] = useState<VideoArticle[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [page, setPage] = useState(1)
  const [mangoBitesPage, setMangoBitesPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [error, setError] = useState("")
  const [hasSearched, setHasSearched] = useState(!!initialQ)

  const debouncedQuery = useDebounce(inputValue, 350)

  useEffect(() => {
    getCategories().then(res => setCategories(res.data ?? [])).catch(() => {})
  }, [])

  useEffect(() => {
    if (!initialQ) inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const params = new URLSearchParams()
    if (debouncedQuery) params.set("q", debouncedQuery)
    if (activeCategory) params.set("category", activeCategory)
    const str = params.toString()
    router.replace(`/search${str ? `?${str}` : ""}`, { scroll: false })
  }, [debouncedQuery, activeCategory])

  const searchQuery = searchParams?.get("q") ?? ""
  const searchCategory = searchParams?.get("category") ?? ""

  const runSearch = useCallback(async (pg: number, append: boolean) => {
    if (!searchQuery && !searchCategory) {
      setArticles([]); setMangoBites([]); setVideos([]); setHasSearched(false); return
    }
    if (pg === 1) setLoading(true)
    else setLoadingMore(true)
    setError("")
    try {
      const [articlesRes, bitesRes, videosRes] = await Promise.all([
        getArticles({
          search: searchQuery || undefined,
          category: searchCategory || undefined,
          page: pg, limit: LIMIT,
        }),
        getPublicShortStories(pg, LIMIT, { search: searchQuery || undefined }).catch(() => ({
          data: [] as PublicShortStory[],
          total: 0,
          pagination: { page: pg, limit: LIMIT, totalPages: 0, hasNextPage: false, hasPrevPage: false },
        })),
        getVideoArticles({
          search: searchQuery || undefined,
          category: searchCategory || undefined,
          page: pg, limit: LIMIT,
        }).catch(() => ({
          data: [] as VideoArticle[],
          pagination: { page: pg, limit: LIMIT, total: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false },
        })),
      ])
      const incoming = articlesRes.data ?? []
      const incomingBites = bitesRes.data ?? []
      const incomingVideos = videosRes.data ?? []
      setArticles(prev => append ? [...prev, ...incoming] : incoming)
      setMangoBites(prev => append ? [...prev, ...incomingBites] : incomingBites)
      setVideos(prev => append ? [...prev, ...incomingVideos] : incomingVideos)
      setTotalCount((articlesRes.pagination.total ?? incoming.length) + (bitesRes.total ?? 0) + (videosRes.pagination.total ?? incomingVideos.length))
      setHasMore((articlesRes.pagination.page ?? pg) < (articlesRes.pagination.totalPages ?? 1))
      setPage(pg)
      setMangoBitesPage(pg)
      setHasSearched(true)
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false); setLoadingMore(false)
    }
  }, [searchQuery, searchCategory])

  useEffect(() => { runSearch(1, false) }, [searchQuery, searchCategory])

  const handleCategoryClick = (slug: string) => {
    setActiveCategory(prev => prev === slug ? "" : slug)
  }

  const clearSearch = () => {
    setInputValue(""); setActiveCategory(""); setArticles([]); setMangoBites([]); setVideos([]); setHasSearched(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") clearSearch()
  }

  const isEmpty = hasSearched && articles.length === 0 && mangoBites.length === 0 && videos.length === 0 && !loading

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <div className="page-container py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-6 tracking-tight" style={{ color: "var(--text-primary)" }}>Search</h1>

          <div className="flex items-center gap-3 rounded-2xl px-5"
            style={{ height: "56px", background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            {loading ? <LoadingSpinner /> : <Search size={20} style={{ color: "var(--text-muted)", flexShrink: 0 }} />}
            <input ref={inputRef} value={inputValue} onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search articles, topics, keywords…"
              className="flex-1 text-base outline-none bg-transparent"
              style={{ color: "var(--text-primary)" }} autoComplete="off" autoCorrect="off" spellCheck={false} />
            {(inputValue || activeCategory) && (
              <button onClick={clearSearch}
                className="p-1.5 rounded-lg transition-opacity hover:opacity-60 flex-shrink-0"
                style={{ color: "var(--text-muted)" }} aria-label="Clear search">
                <X size={18} />
              </button>
            )}
          </div>

          {hasSearched && !loading && (
            <p className="text-sm mt-3" style={{ color: "var(--text-muted)" }}>
              {articles.length === 0
                ? "No results"
                : <><strong style={{ color: "var(--text-primary)" }}>{totalCount}</strong> result{totalCount !== 1 ? "s" : ""}{searchQuery && <> for <strong style={{ color: "var(--text-primary)" }}>&quot;{searchQuery}&quot;</strong></>}</>
              }
            </p>
          )}
        </div>

        {categories.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <SlidersHorizontal size={14} style={{ color: "var(--text-muted)" }} />
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Filter by category
              </span>
            </div>
            <div className="flex gap-2 flex-wrap" role="group" aria-label="Category filters">
              <button onClick={() => setActiveCategory("")}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-150"
                style={{
                  background: !activeCategory ? "var(--text-primary)" : "var(--bg-surface)",
                  color: !activeCategory ? "var(--bg)" : "var(--text-secondary)",
                  border: `1px solid ${!activeCategory ? "var(--text-primary)" : "var(--border)"}`,
                }}>
                All
              </button>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => handleCategoryClick(cat.slug)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-150"
                  style={{
                    background: activeCategory === cat.slug ? (cat.color ?? "var(--accent)") : "var(--bg-surface)",
                    color: activeCategory === cat.slug ? "#ffffff" : "var(--text-secondary)",
                    border: `1px solid ${activeCategory === cat.slug ? (cat.color ?? "var(--accent)") : "var(--border)"}`,
                  }}>
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {!hasSearched && !loading && <IdleState />}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <ArticleCardSkeleton key={i} />)}
          </div>
        )}

        {error && (
          <div className="rounded-2xl px-6 py-5 text-sm"
            style={{ background: "rgba(185,28,28,0.06)", border: "1px solid rgba(185,28,28,0.15)", color: "var(--breaking)" }}>
            {error}
          </div>
        )}

        {isEmpty && <EmptyState query={searchQuery} />}

        {!loading && articles.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map(article => <ArticleCard key={article.id} article={article} />)}
          </div>
        )}

        {!loading && mangoBites.length > 0 && (
          <div className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>
              Mango Bites
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {mangoBites.map(story => <MangoBiteCard key={story.id} story={story} />)}
            </div>
          </div>
        )}

        {!loading && videos.length > 0 && (
          <div className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>
              Mango Lens
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map(video => (
                <Link key={video.id} href={`/video/${video.slug}`}
                  className="group flex flex-col rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
                  style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                  <div className="relative flex-shrink-0" style={{ aspectRatio: "16/9" }}>
                    {video.cover_image ? (
                      <img src={video.cover_image} alt={video.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ background: "var(--bg-subtle)" }}>
                        <span className="text-3xl opacity-20">🎬</span>
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
                        style={{ background: "rgba(200,130,10,0.9)", color: "#fff", boxShadow: "0 4px 16px rgba(0,0,0,0.3)" }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21" /></svg>
                      </div>
                    </div>
                    {video.video_duration != null && video.video_duration > 0 && (
                      <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[11px] font-bold"
                        style={{ background: "rgba(0,0,0,0.75)", color: "#fff" }}>
                        {Math.floor(video.video_duration / 60)}:{String(video.video_duration % 60).padStart(2, "0")}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col flex-1 p-5">
                    {video.category_name && (
                      <span className="text-[10px] font-bold uppercase tracking-wider mb-2 block"
                        style={{ color: video.category_color ?? "var(--accent)" }}>
                        {video.category_name}
                      </span>
                    )}
                    <h2 className="text-base font-semibold leading-snug line-clamp-2 mb-3 transition-colors group-hover:text-[var(--accent)]"
                      style={{ color: "var(--text-primary)" }}>
                      {video.title}
                    </h2>
                    {video.excerpt && (
                      <p className="text-sm leading-relaxed line-clamp-2 mb-4 flex-1" style={{ color: "var(--text-muted)" }}>
                        {video.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-[11px] pt-3 mt-auto"
                      style={{ color: "var(--text-muted)", borderTop: "1px solid var(--border)" }}>
                      <span className="flex items-center gap-1"><Clock size={11} />{timeAgo(video.published_at)}</span>
                      {video.view_count != null && <span>{video.view_count.toLocaleString()} views</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {hasMore && !loading && (
          <div className="mt-10 flex justify-center">
            <button onClick={() => runSearch(page + 1, true)} disabled={loadingMore}
              className="flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-semibold transition-opacity disabled:opacity-50 hover:opacity-80"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
              {loadingMore ? <><LoadingSpinner size={14} />Loading…</> : "Load more results"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
