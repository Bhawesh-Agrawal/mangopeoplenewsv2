"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Clock, Eye, ChevronRight, ArrowRight } from "lucide-react"
import { useCategories } from "@/lib/categories/CategoriesProvider"
import { getArticles } from "@/lib/api/articles"
import type { Article, Category } from "@/lib/types"
import { cloudinaryCropUrl, cloudinaryCropSrcSet, cloudinaryUrl, timeAgo, formatCount, truncate } from "@/lib/utils"
import MarketTicker from "@/components/ui/MarketTicker"
import { applyCropStyle } from "@/lib/crop"

function HeroArticle({ article }: { article: Article }) {
  const crop = article.cover_crop ?? null
  const styles = applyCropStyle(crop)
  const hasCropZoom = (crop?.zoom ?? 1) > 1

  return (
    <Link href={`/article/${article.slug}`} className="group block">
      <div className="flex items-center gap-2 mb-3">
        {article.is_breaking && <span className="breaking-strip">● Breaking</span>}
        {article.is_featured && !article.is_breaking && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wide"
            style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>Featured</span>
        )}
      </div>
      <h1 className="font-display font-black leading-tight tracking-tight mb-3 transition-colors duration-150 group-hover:text-[var(--accent)]"
        style={{ color: "var(--text-primary)", fontSize: "clamp(24px, 3.5vw, 36px)" }}>
        {article.title}
      </h1>
      <div className="flex items-center gap-2 text-xs mb-5" style={{ color: "var(--text-muted)" }}>
        <span className="font-medium" style={{ color: "var(--text-secondary)" }}>{article.author_name}</span>
        <span>·</span>
        <span className="flex items-center gap-1"><Clock size={10} />{timeAgo(article.published_at)}</span>
        <span>·</span>
        <span>{article.reading_time} min</span>
        {article.view_count > 500 && (<><span>·</span><span className="flex items-center gap-1"><Eye size={10} />{formatCount(article.view_count)}</span></>)}
      </div>
      {(article.subtitle || article.excerpt) && (
        <p className="hidden md:block text-base leading-relaxed max-w-2xl line-clamp-2 mb-6"
          style={{ color: "var(--text-secondary)" }}>
          {article.subtitle || truncate(article.excerpt, 30)}
        </p>
      )}
      {article.cover_image && (
        <div className="w-full rounded-xl overflow-hidden img-zoom"
          style={{ ...styles.container, aspectRatio: "16/9" }}>
          <img src={cloudinaryCropUrl(article.cover_image, crop, 1280, 720)}
            srcSet={cloudinaryCropSrcSet(article.cover_image, crop, 1280, 720)}
            alt={article.title}
            className={`w-full h-full object-cover transition-transform duration-500 ${hasCropZoom ? '' : 'group-hover:scale-105'}`}
            loading="eager" width={1280} height={720} style={styles.img} />
        </div>
      )}
    </Link>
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
            <div className="flex-shrink-0 rounded-lg overflow-hidden" style={{ width: "120px", aspectRatio: "16 / 9" }}>
              <img src={cloudinaryCropUrl(article.cover_image, article.cover_crop ?? null, 240, 135)} alt={article.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy" draggable={false} />
            </div>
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
  const crop = article.cover_crop ?? null
  const styles = applyCropStyle(crop)
  const hasCropZoom = (crop?.zoom ?? 1) > 1

  return (
    <Link href={`/article/${article.slug}`} className="group block min-w-[240px] md:min-w-0">
      <div className="rounded-[1.5rem] overflow-hidden mb-4" style={{ ...styles.container, aspectRatio: "16 / 9" }}>
        {article.cover_image ? (
          <img src={cloudinaryCropUrl(article.cover_image, crop, 720, 405)}
            srcSet={cloudinaryCropSrcSet(article.cover_image, crop, 720, 405)}
            alt={article.title}
            className={`w-full h-full object-cover transition-transform duration-500 ${hasCropZoom ? '' : 'group-hover:scale-105'}`}
            loading="lazy" width={720} height={405} style={styles.img} />
        ) : (
          <div className="w-full h-full" style={{ background: "var(--bg-muted)" }} />
        )}
      </div>
      <div className="flex items-center gap-2 mb-3">
        {article.is_breaking && <span className="breaking-strip">● Breaking</span>}
        {article.is_featured && !article.is_breaking && (
          <span className="text-[10px] font-semibold px-2 py-1 rounded-sm uppercase tracking-wide"
            style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>Featured</span>
        )}
      </div>
      <h3 className="font-display font-semibold leading-tight tracking-tight mb-2 transition-colors duration-150 group-hover:text-[var(--accent)]"
        style={{ color: "var(--text-primary)", fontSize: "clamp(16px, 2vw, 22px)" }}>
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
  const crop = article.cover_crop ?? null
  const styles = applyCropStyle(crop)
  const hasCropZoom = (crop?.zoom ?? 1) > 1

  return (
    <Link href={`/article/${article.slug}`}
      className={`group block py-5 ${isLast ? "" : "border-b border-[var(--border-muted)]"} transition-colors duration-200 hover:bg-[var(--bg-surface)]`}>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0">
          {article.is_breaking && <span className="breaking-strip mb-2 inline-block">● Breaking</span>}
          <h3 className="font-display font-semibold leading-tight tracking-tight text-lg sm:text-xl"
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
            {article.view_count > 500 && (<><span>·</span><span className="flex items-center gap-1"><Eye size={10} />{formatCount(article.view_count)}</span></>)}
          </div>
        </div>
        {article.cover_image && (
          <div className="hidden sm:block flex-shrink-0 rounded-xl overflow-hidden"
            style={{ ...styles.container, width: "120px", aspectRatio: "16/9" }}>
            <img src={cloudinaryCropUrl(article.cover_image, crop, 120, 67.5)}
              srcSet={cloudinaryCropSrcSet(article.cover_image, crop, 120, 67.5)}
              alt={article.title}
              className={`w-full h-full object-cover transition-transform duration-500 ${hasCropZoom ? '' : 'group-hover:scale-105'}`}
              loading="lazy" width={120} height={67.5} style={styles.img} />
          </div>
        )}
      </div>
    </Link>
  )
}

function ArticleRow({ article, isLast, size = "normal" }: { article: Article; isLast: boolean; size?: "large" | "normal" | "small" }) {
  const crop = article.cover_crop ?? null
  const styles = applyCropStyle(crop)
  const hasCropZoom = (crop?.zoom ?? 1) > 1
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
        <h2 className={`font-display font-bold leading-tight transition-colors duration-150 group-hover:text-[var(--accent)] ${size === "large" ? "text-display-md line-clamp-3" : "text-display-sm line-clamp-2"}`}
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
          {article.view_count > 500 && (<><span>·</span><span className="flex items-center gap-1"><Eye size={10} />{formatCount(article.view_count)}</span></>)}
        </div>
      </div>
      {article.cover_image && (
        <div className="flex-shrink-0 rounded-xl overflow-hidden img-zoom self-start"
          style={{ ...styles.container, width: `${imgW}px`, aspectRatio: "16/9" }}>
          <img src={cloudinaryCropUrl(article.cover_image, crop, imgW, imgH)}
            srcSet={cloudinaryCropSrcSet(article.cover_image, crop, imgW, imgH)}
            alt=""
            className={`w-full h-full object-cover transition-transform duration-500 ${hasCropZoom ? '' : 'group-hover:scale-105'}`}
            loading="lazy" width={imgW} height={imgH} style={styles.img} />
        </div>
      )}
    </Link>
  )
}

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-6">
      <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
      <span className="section-label px-2">{label}</span>
      <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
    </div>
  )
}

interface CategoryClientProps {
  slug: string
  category: Category | null
  initialArticles: Article[]
  initialHasMore: boolean
}

export default function CategoryClient({
  slug,
  category,
  initialArticles,
  initialHasMore,
}: CategoryClientProps) {
  const { categories } = useCategories()

  const [allArticles, setAllArticles] = useState<Article[]>(initialArticles)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [loadingMore, setLoadingMore] = useState(false)

  const LIMIT = 20
  const isMarkets = slug === "market"

  useEffect(() => {
    setAllArticles(initialArticles)
    setPage(1)
    setHasMore(initialHasMore)
    setLoadingMore(false)
  }, [slug, initialArticles, initialHasMore])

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

  const heroArticle = allArticles[0]
  const spotlightArticles = allArticles.slice(1, 8)
  const relatedArticles = allArticles.slice(8, 14)
  const moreStories = allArticles.slice(14, 20)
  const continueBatch = allArticles.slice(20)

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <div className="page-container">
        <div className="pt-6 pb-0">
          <nav className="flex items-center gap-1.5 mb-4 text-xs" style={{ color: "var(--text-muted)" }}>
            <Link href="/" className="transition-colors hover:text-[var(--accent)]">Home</Link>
            <ChevronRight size={11} />
            <span style={{ color: "var(--text-primary)" }}>{category?.name ?? slug}</span>
          </nav>

          <div>
            {allArticles.length > 0 && (
              <span className="text-sm hidden sm:block" style={{ color: "var(--text-muted)" }}>
                {allArticles.length} stories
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
          {allArticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="text-5xl mb-4">📰</p>
              <h2 className="font-display font-bold text-display-sm mb-2" style={{ color: "var(--text-primary)" }}>
                No stories yet in {category?.name ?? slug}
              </h2>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Check back soon — we publish daily.</p>
            </div>
          ) : (
            <>
              {heroArticle && (
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 pb-8"
                  style={{ borderBottom: "1px solid var(--border)" }}>
                  <HeroArticle article={heroArticle} />
                  {relatedArticles.length > 0 && (
                    <div className="lg:pl-8" style={{ borderLeft: "1px solid var(--border)" }}>
                      <p className="section-label mb-0 pb-3" style={{ borderBottom: "1px solid var(--border-muted)" }}>
                        Related articles
                      </p>
                      <SecondaryList articles={relatedArticles} />
                    </div>
                  )}
                </div>
              )}

              {spotlightArticles.length > 0 && (
                <div className="mt-10">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h2 className="section-label mb-0">Spotlight</h2>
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
                <div className="flex justify-center pt-10 pb-4">
                  <button onClick={loadMore} disabled={loadingMore}
                    className="btn-ghost px-10 py-3 text-sm flex items-center gap-2 disabled:opacity-50">
                    {loadingMore ? (
                      <><span className="w-4 h-4 rounded-full border-2 animate-spin"
                        style={{ borderColor: "var(--accent) transparent var(--accent) var(--accent)" }} />Loading…</>
                    ) : (
                      <>Load more stories <ArrowRight size={14} /></>
                    )}
                  </button>
                </div>
              )}

              {!hasMore && allArticles.length > 0 && (
                <p className="text-center text-xs pt-8 pb-4" style={{ color: "var(--text-faint)" }}>
                  You've read it all · {allArticles.length} stories
                </p>
              )}
            </>
          )}
        </div>

        {categories.length > 1 && (
          <div className="pb-10 pt-2" style={{ borderTop: "1px solid var(--border)" }}>
            <p className="section-label mt-5 mb-3">Other sections</p>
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
