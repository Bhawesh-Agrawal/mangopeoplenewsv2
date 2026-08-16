"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import Link from "next/link"
import { Clock, ChevronRight, Play } from "lucide-react"
import { useCategories } from "@/lib/categories/CategoriesProvider"
import { getArticles, getCategoryTopPicks } from "@/lib/api/articles"
import { getVideoArticles } from "@/lib/api/videos"
import type { Article, Category, VideoArticle } from "@/lib/types"
import { timeAgo, truncate } from "@/lib/utils"
import { getVideoThumbnail, formatDuration } from "@/lib/videoUtils"
import MarketTicker from "@/components/ui/MarketTicker"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"

function HeroArticle({ article }: { article: Article }) {
  return (
    <Link href={`/article/${article.slug}`} className="group block">
      <div className="flex items-center gap-2 mb-3">
        {article.is_breaking && <span className="breaking-strip">● Breaking</span>}
        {article.is_featured && !article.is_breaking && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wide"
            style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>Featured</span>
        )}
      </div>
      <h1 className="text-display-xl mb-3 transition-colors duration-150 group-hover:text-[var(--accent)]"
        style={{ color: "var(--text-primary)" }}>
        {article.title}
      </h1>
      <div className="flex items-center gap-2 text-xs mb-5" style={{ color: "var(--text-muted)" }}>
        <span className="font-medium" style={{ color: "var(--text-secondary)" }}>{article.author_name}</span>
        <span>·</span>
        <span className="flex items-center gap-1"><Clock size={10} />{timeAgo(article.published_at)}</span>
        <span>·</span>
        <span>{article.reading_time} min</span>
      </div>
      {(article.subtitle || article.excerpt) && (
        <p className="hidden md:block text-base leading-relaxed max-w-2xl line-clamp-2 mb-6"
          style={{ color: "var(--text-secondary)" }}>
          {article.subtitle || truncate(article.excerpt, 30)}
        </p>
      )}
      {article.cover_image && (
        <ArticleCoverImage
          src={article.cover_image}
          alt={article.title}
          crop={article.cover_crop ?? null}
          cloudW={1280}
          cloudH={720}
          className="w-full rounded-xl"
          sizes="100vw"
        />
      )}
    </Link>
  )
}

function VideoList({ videos }: { videos: VideoArticle[] }) {
  return (
    <div>
      {videos.map((video, i) => {
        const thumbnail = video.cover_image || getVideoThumbnail(video.video_url, video.video_provider) || undefined
        return (
          <Link key={video.id} href={`/video/${video.slug}`}
            className="flex gap-3 py-4 group"
            style={{ borderBottom: i < videos.length - 1 ? "1px solid var(--border-muted)" : "none" }}>
            <div className="flex-shrink-0 rounded-lg overflow-hidden relative" style={{ width: "80px", aspectRatio: "16/9", background: "var(--bg-muted)" }}>
              {thumbnail ? (
                <img src={thumbnail} alt={video.title} className="w-full h-full object-cover" loading="lazy" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><Play size={16} style={{ color: "var(--text-muted)" }} /></div>
              )}
              {video.video_duration != null && (
                <div className="absolute bottom-1 right-1 px-1 py-0.5 rounded text-[9px] font-semibold" style={{ background: "rgba(0,0,0,0.75)", color: "#fff" }}>
                  {formatDuration(video.video_duration)}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold leading-snug line-clamp-3 transition-colors duration-150 group-hover:text-[var(--accent)]"
                style={{ color: "var(--text-primary)" }}>
                {video.title}
              </h3>
              <div className="flex items-center gap-1.5 mt-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                <Clock size={10} /><span>{timeAgo(video.published_at)}</span>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

function SecondaryList({ articles }: { articles: Article[] }) {
  return (
    <div>
      {articles.map((article, i) => (
        <Link key={article.id} href={`/article/${article.slug}`}
          className="flex gap-3 py-4 group"
          style={{ borderBottom: i < articles.length - 1 ? "1px solid var(--border-muted)" : "none" }}>
          {article.cover_image && (
            <ArticleCoverImage
              src={article.cover_image}
              alt={article.title}
              crop={article.cover_crop ?? null}
              cloudW={240}
              cloudH={135}
              className="flex-shrink-0 rounded-lg"
              style={{ width: "120px" }}
              noHover
            />
          )}
          <div className="flex-1 min-w-0">
            {article.is_breaking && <span className="breaking-strip mb-1.5 inline-block">● Breaking</span>}
            <h3 className="text-sm font-semibold leading-snug line-clamp-3 transition-colors duration-150 group-hover:text-[var(--accent)]"
              style={{ color: "var(--text-primary)" }}>
              {article.title}
            </h3>
            <div className="flex items-center gap-1.5 mt-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
              <Clock size={10} /><span>{timeAgo(article.published_at)}</span><span>.</span><span>{article.reading_time} min</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}

function FeaturedCard({ article }: { article: Article }) {
  return (
    <Link href={`/article/${article.slug}`} className="group block min-w-[240px] md:min-w-0">
      {article.cover_image ? (
        <ArticleCoverImage
          src={article.cover_image}
          alt={article.title}
          crop={article.cover_crop ?? null}
          cloudW={720}
          cloudH={405}
          className="rounded-[1.5rem] mb-4"
          sizes="(max-width: 768px) 240px, 384px"
        />
      ) : (
        <div className="rounded-[1.5rem] mb-4" style={{ aspectRatio: "16 / 9", background: "var(--bg-muted)" }} />
      )}
      <div className="flex items-center gap-2 mb-3">
        {article.is_breaking && <span className="breaking-strip">● Breaking</span>}
        {article.is_featured && !article.is_breaking && (
          <span className="text-[10px] font-semibold px-2 py-1 rounded-sm uppercase tracking-wide"
            style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>Featured</span>
        )}
      </div>
      <h3 className="font-semibold leading-tight tracking-tight mb-2 transition-colors duration-150 group-hover:text-[var(--accent)]"
        style={{ color: "var(--text-primary)" }}>
        {article.title}
      </h3>
      {(article.subtitle || article.excerpt) && (
        <p className="text-sm leading-relaxed line-clamp-3" style={{ color: "var(--text-secondary)" }}>
          {article.subtitle || truncate(article.excerpt, 26)}
        </p>
      )}
      <div className="flex items-center gap-2 mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
        <span>{timeAgo(article.published_at)}</span><span>·</span><span>{article.reading_time} min read</span>
      </div>
    </Link>
  )
}

function FeaturedCarousel({ articles }: { articles: Article[] }) {
  return (
    <div className="space-y-5">
      <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {articles.map(article => <FeaturedCard key={article.id} article={article} />)}
      </div>
      <div className="md:hidden overflow-x-auto scrollbar-none -mx-4 px-4 pb-4">
        <div className="flex gap-4">
          {articles.map(article => (
            <div key={article.id} className="min-w-[260px]"><FeaturedCard article={article} /></div>
          ))}
        </div>
      </div>
    </div>
  )
}

function MoreStoryCard({ article, isLast }: { article: Article; isLast: boolean }) {
  return (
    <Link href={`/article/${article.slug}`}
      className={`group block py-5 ${isLast ? "" : "border-b border-[var(--border-muted)]"} transition-colors duration-200 hover:bg-[var(--bg-surface)]`}>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0">
          {article.is_breaking && <span className="breaking-strip mb-2 inline-block">● Breaking</span>}
          <h3 className="font-semibold leading-tight tracking-tight text-lg sm:text-xl"
            style={{ color: "var(--text-primary)" }}>
            {article.title}
          </h3>
          {article.subtitle && (
            <p className="text-sm leading-relaxed mt-2 line-clamp-2" style={{ color: "var(--text-secondary)", wordBreak: "break-word" }}>
              {article.subtitle}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px]" style={{ color: "var(--text-muted)" }}>
            <span>{article.author_name}</span><span>·</span><span>{timeAgo(article.published_at)}</span>
            <span>·</span><span>{article.reading_time} min read</span>
          </div>
        </div>
        {article.cover_image && (
          <ArticleCoverImage
            src={article.cover_image}
            alt={article.title}
            crop={article.cover_crop ?? null}
            cloudW={240}
            cloudH={135}
            className="hidden sm:block flex-shrink-0 rounded-xl"
            style={{ width: "120px" }}
            noHover
          />
        )}
      </div>
    </Link>
  )
}

function ArticleRow({ article, isLast, size = "normal" }: { article: Article; isLast: boolean; size?: "large" | "normal" | "small" }) {
  const imgW = size === "large" ? 160 : size === "small" ? 80 : 112
  const imgH = size === "large" ? 90 : size === "small" ? 45 : 63

  return (
    <Link href={`/article/${article.slug}`}
      className="flex gap-4 py-5 group"
      style={{ borderBottom: isLast ? "none" : "1px solid var(--border-muted)" }}>
      <div className="flex-1 min-w-0">
        {(article.is_breaking || article.is_featured) && (
          <div className="flex items-center gap-2 mb-1.5">
            {article.is_breaking && <span className="breaking-strip">● Breaking</span>}
            {article.is_featured && !article.is_breaking && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-sm"
                style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>Featured</span>
            )}
          </div>
        )}
        <h2 className={`font-bold leading-tight transition-colors duration-150 group-hover:text-[var(--accent)] ${size === "large" ? "text-heading-lg line-clamp-3" : "text-heading-md line-clamp-2"}`}
          style={{ color: "var(--text-primary)" }}>
          {article.title}
        </h2>
        {size !== "small" && article.excerpt && (
          <p className="text-sm leading-relaxed mt-1.5 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center gap-2 mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
          <span className="font-medium" style={{ color: "var(--text-secondary)" }}>{article.author_name}</span>
          <span>·</span>
          <span className="flex items-center gap-1"><Clock size={10} />{timeAgo(article.published_at)}</span>
          <span>·</span>
          <span>{article.reading_time} min read</span>
        </div>
      </div>
      {article.cover_image && (
        <ArticleCoverImage
          src={article.cover_image}
          alt=""
          crop={article.cover_crop ?? null}
          cloudW={imgW * 2}
          cloudH={imgH * 2}
          className="flex-shrink-0 rounded-xl self-start"
          style={{ width: `${imgW}px` }}
          noHover
        />
      )}
    </Link>
  )
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-6">
      <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
      <span className="text-label px-2">{label}</span>
      <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
    </div>
  )
}

function VideoCard({ video }: { video: VideoArticle }) {
  const thumbnail = video.cover_image || getVideoThumbnail(video.video_url, video.video_provider) || undefined
  return (
    <Link href={`/video/${video.slug}`} className="group block min-w-[240px] md:min-w-0">
      <div className="relative rounded-[1.5rem] mb-4 overflow-hidden" style={{ aspectRatio: "16/9", background: "var(--bg-muted)" }}>
        {thumbnail ? (
          <img src={thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center"><Play size={32} style={{ color: "var(--text-muted)" }} /></div>
        )}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "rgba(200,130,10,0.95)", color: "#fff" }}>
            <Play size={24} fill="currentColor" className="ml-1" />
          </div>
        </div>
        {video.video_duration != null && (
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-semibold" style={{ background: "rgba(0,0,0,0.75)", color: "#fff" }}>
            {formatDuration(video.video_duration)}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wide" style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>Video</span>
      </div>
      <h3 className="font-semibold leading-tight tracking-tight mb-2 transition-colors duration-150 group-hover:text-[var(--accent)]"
        style={{ color: "var(--text-primary)" }}>
        {video.title}
      </h3>
      {video.excerpt && (
        <p className="text-sm leading-relaxed line-clamp-2" style={{ color: "var(--text-secondary)" }}>
          {truncate(video.excerpt, 26)}
        </p>
      )}
      <div className="flex items-center gap-2 mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
        <span>{timeAgo(video.published_at)}</span>
        {video.video_duration != null && <><span>·</span><span>{formatDuration(video.video_duration)}</span></>}
      </div>
    </Link>
  )
}

function VideoCarousel({ videos }: { videos: VideoArticle[] }) {
  return (
    <div className="space-y-5">
      <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {videos.map(video => <VideoCard key={video.id} video={video} />)}
      </div>
      <div className="md:hidden overflow-x-auto scrollbar-none -mx-4 px-4 pb-4">
        <div className="flex gap-4">
          {videos.map(video => (
            <div key={video.id} className="min-w-[260px]"><VideoCard video={video} /></div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface CategoryClientProps {
  slug: string
  category: Category | null
  initialArticles: Article[]
  initialHasMore: boolean
  initialVideos?: VideoArticle[]
}

export default function CategoryClient({
  slug,
  category,
  initialArticles,
  initialHasMore,
  initialVideos = [],
}: CategoryClientProps) {
  const { categories } = useCategories()

  const [allArticles, setAllArticles] = useState<Article[]>(initialArticles)
  const [allVideos, setAllVideos] = useState<VideoArticle[]>(initialVideos)
  const [topPicks, setTopPicks] = useState<Article[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [loadingMore, setLoadingMore] = useState(false)

  const LIMIT = 20
  const isMarkets = slug === "market"

  useEffect(() => {
    setAllArticles(initialArticles)
    setAllVideos(initialVideos)
    setPage(1)
    setHasMore(initialHasMore)
    setLoadingMore(false)
  }, [slug, initialArticles, initialHasMore, initialVideos])

  useEffect(() => {
    if (!slug) return
    let cancelled = false
    getCategoryTopPicks(slug, 6)
      .then((res) => {
        if (!cancelled) setTopPicks(res.data ?? [])
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [slug])

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore || !slug) return
    setLoadingMore(true)
    const nextPage = page + 1
    try {
      const res = await getArticles({ category: slug, limit: LIMIT, page: nextPage })
      setAllArticles(prev => [...prev, ...(res.data ?? [])])
      setPage(nextPage)
      setHasMore(res.pagination?.hasNextPage ?? false)
    } catch {
      setHasMore(false)
    } finally {
      setLoadingMore(false)
    }
  }, [loadingMore, hasMore, slug, page])

  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sentinelRef.current || !hasMore) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore()
      },
      { rootMargin: "200px" },
    )
    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [hasMore, loadMore])

  const heroArticle = allArticles[0]
  const spotlightArticles = allArticles.slice(1, 8)
  const moreStories = allArticles.slice(14, 20)
  const continueBatch = allArticles.slice(20)

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <div className="page-container">
        <div className="pt-6 pb-0">
          <nav className="flex items-center gap-1.5 mb-4 text-xs" style={{ color: "var(--text-muted)" }}>
            <Link href="/" className="transition-colors hover:text-[var(--accent)]">Home</Link>
            <ChevronRight size={11} />
            <span className="whitespace-nowrap" style={{ color: "var(--text-primary)" }}>{category?.name ?? slug}</span>
          </nav>

          <div>
            {(allArticles.length > 0 || allVideos.length > 0) && (
              <span className="text-sm hidden sm:block" style={{ color: "var(--text-muted)" }}>
                {allArticles.length} stories · {allVideos.length} videos
              </span>
            )}
            {isMarkets && (
              <div className="flex items-center gap-1.5 pb-1">
                <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#15803D" }} />
                <span className="text-xs font-medium" style={{ color: "#15803D" }}>Live data</span>
              </div>
            )}
          </div>
        </div>

        {isMarkets && (
          <div className="py-1" style={{ borderBottom: "1px solid var(--border)" }}>
            <MarketTicker />
          </div>
        )}

        <div className="py-2">
          {allArticles.length === 0 && allVideos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="text-5xl mb-4">📰</p>
              <h2 className="font-bold text-heading-md mb-2" style={{ color: "var(--text-primary)" }}>
                No stories yet in {category?.name ?? slug}
              </h2>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Check back soon — we publish daily.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
              <div>
                {heroArticle && (
                  <div className="pb-8" style={{ borderBottom: "1px solid var(--border)" }}>
                    <HeroArticle article={heroArticle} />
                  </div>
                )}

                {spotlightArticles.length > 0 && (
                  <div className="mt-10">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <h2 className="text-label mb-0">Spotlight</h2>
                      <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
                        Swipe or scroll for more
                      </span>
                    </div>
                    <FeaturedCarousel articles={spotlightArticles} />
                  </div>
                )}

                {moreStories.length > 0 && (
                  <div className="mt-10">
                    <SectionDivider label="More stories" />
                    <div className="space-y-0 divide-y divide-[var(--border-muted)]">
                      {moreStories.map((article, i) => (
                        <MoreStoryCard key={article.id} article={article} isLast={i === moreStories.length - 1} />
                      ))}
                    </div>
                  </div>
                )}

                {continueBatch.length > 0 && (
                  <div className="mt-10">
                    <SectionDivider label="Continue reading" />
                    {continueBatch.map((article, i) => (
                      <ArticleRow key={article.id} article={article} isLast={i === continueBatch.length - 1} size="normal" />
                    ))}
                  </div>
                )}

                {hasMore && (
                  <div ref={sentinelRef} className="flex justify-center py-8">
                    {loadingMore && (
                      <span className="w-5 h-5 rounded-full border-2 animate-spin"
                        style={{ borderColor: "var(--accent) transparent var(--accent) var(--accent)" }} />
                    )}
                  </div>
                )}

                {!hasMore && allArticles.length > 0 && (
                  <p className="text-center text-xs pt-8 pb-4" style={{ color: "var(--text-faint)" }}>
                    You've read it all · {allArticles.length} stories
                  </p>
                )}
              </div>

              {topPicks.length > 0 && (
                <aside className="hidden lg:block">
                  <div className="sticky top-24 space-y-8">
                    <div>
                      <div className="pb-3 mb-4" style={{ borderBottom: "1px solid var(--border)" }}>
                        <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                          Top Picks
                        </h2>
                      </div>
                      <SecondaryList articles={topPicks} />
                    </div>

                    {allVideos.length > 0 && (
                      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
                        <div className="pb-3 mb-4" style={{ borderBottom: "1px solid var(--border)" }}>
                          <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                            Mango Lens
                          </h2>
                        </div>
                        <VideoList videos={allVideos} />
                      </div>
                    )}
                  </div>
                </aside>
              )}
            </div>
          )}
        </div>

        {categories.length > 1 && (
          <div className="pb-10 pt-2" style={{ borderTop: "1px solid var(--border)" }}>
            <p className="text-label mt-5 mb-3">Other sections</p>
            <div className="flex gap-2 overflow-x-auto scrollbar-none pb-2">
              {categories.filter(c => c.slug !== slug).map(cat => (
                <Link key={cat.id} href={`/category/${cat.slug}`}
                  className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-150"
                  style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: cat.color }} />
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
