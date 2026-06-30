"use client"

import { useState, useMemo, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { Clock, Eye, ArrowRight, SlidersHorizontal } from "lucide-react"
import { cloudinaryCropUrl, timeAgo, formatCount } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import type { Article } from "@/lib/types"

interface UserProfile {
  id: string
  full_name: string
  display_name: string
  avatar_url: string
  bio: string
  email: string
  instagram_profile: string
  twitter_profile: string
  linkedin_profile: string
  created_at: string
  role: string
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

// ── Social Icons ──────────────────────────────────────────

function InstagramIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  )
}

function TwitterIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  )
}

function LinkedinIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

// ── Article Card ──────────────────────────────────────────

function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  const crop = article.cover_crop ?? null
  const styles = applyCropStyle(crop)
  const hasCropZoom = (crop?.zoom ?? 1) > 1

  if (featured) {
    return (
      <Link href={`/article/${article.slug}`}
        className="group block col-span-full rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_400px]">
          {article.cover_image ? (
            <div className="overflow-hidden"
              style={{ ...styles.container, aspectRatio: "16/9", minHeight: "200px" }}>
              <Image src={cloudinaryCropUrl(article.cover_image, crop, 1280, 720)}
                alt={article.title}
                className={`w-full h-full object-cover transition-transform duration-300 ${hasCropZoom ? "" : "group-hover:scale-[1.03]"}`}
                width={1280} height={720} unoptimized sizes="(max-width: 768px) 100vw, 400px" style={styles.img} />
            </div>
          ) : (
            <div className="flex items-center justify-center"
              style={{ aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
              <span className="text-4xl opacity-20">{"\uD83D\uDCF0"}</span>
            </div>
          )}
          <div className="flex flex-col p-6 md:p-8 justify-center">
            <div className="flex items-center gap-2 mb-3">
              {article.is_breaking && <span className="breaking-strip">{"\u25CF"} Breaking</span>}
              {article.is_featured && !article.is_breaking && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wide"
                  style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>Featured</span>
              )}
              {article.category_name && (
                <span className="text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: article.category_color ?? "var(--accent)" }}>
                  {article.category_name}
                </span>
              )}
            </div>
            <h2 className="font-display font-black leading-tight tracking-tight mb-3 transition-colors duration-150 group-hover:text-[var(--accent)]"
              style={{ color: "var(--text-primary)", fontSize: "clamp(20px, 3vw, 28px)" }}>
              {article.title}
            </h2>
            {(article.subtitle || article.excerpt) && (
              <p className="text-sm leading-relaxed line-clamp-3 mb-4" style={{ color: "var(--text-secondary)" }}>
                {article.subtitle || article.excerpt}
              </p>
            )}
            <div className="flex items-center gap-4 text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="flex items-center gap-1"><Clock size={11} />{timeAgo(article.published_at)}</span>
              <span>{article.reading_time} min read</span>
              {article.view_count > 0 && (
                <span className="flex items-center gap-1"><Eye size={11} />{formatCount(article.view_count)}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/article/${article.slug}`}
      className="group flex flex-col rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
      {article.cover_image ? (
        <div className="overflow-hidden flex-shrink-0"
          style={{ ...styles.container, aspectRatio: "16/9" }}>
          <Image src={cloudinaryCropUrl(article.cover_image, crop, 720, 405)}
            alt={article.title}
            className={`w-full h-full object-cover transition-transform duration-300 ${hasCropZoom ? "" : "group-hover:scale-[1.03]"}`}
            width={720} height={405} unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" style={styles.img} />
        </div>
      ) : (
        <div className="flex-shrink-0 flex items-center justify-center"
          style={{ aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
          <span className="text-3xl opacity-20">{"\uD83D\uDCF0"}</span>
        </div>
      )}
      <div className="flex flex-col flex-1 p-5">
        {article.category_name && (
          <span className="text-[10px] font-bold uppercase tracking-wider mb-2 block"
            style={{ color: article.category_color ?? "var(--accent)" }}>
            {article.category_name}
          </span>
        )}
        <h3 className="text-base font-semibold leading-snug line-clamp-2 mb-3 transition-colors group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}>
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="text-sm leading-relaxed line-clamp-2 mb-4 flex-1" style={{ color: "var(--text-muted)" }}>
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center gap-4 text-[11px] pt-3 mt-auto"
          style={{ color: "var(--text-muted)", borderTop: "1px solid var(--border)" }}>
          <span className="flex items-center gap-1"><Clock size={11} />{timeAgo(article.published_at)}</span>
          {article.reading_time && <span>{article.reading_time} min read</span>}
          {article.view_count > 0 && (
            <span className="flex items-center gap-1 ml-auto"><Eye size={11} />{formatCount(article.view_count)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}

// ── Main Component ────────────────────────────────────────

interface UserClientProps {
  profile: UserProfile
  articles: Article[]
  pagination: Pagination
  joinedDate: string
}

export default function UserClient({ profile, articles: initialArticles, pagination: initialPagination, joinedDate }: UserClientProps) {
  const [articles, setArticles] = useState<Article[]>(initialArticles)
  const [pagination, setPagination] = useState<Pagination>(initialPagination)
  const [loadingMore, setLoadingMore] = useState(false)
  const [activeCategory, setActiveCategory] = useState("")
  const [sortBy, setSortBy] = useState<"newest" | "views" | "oldest">("newest")

  // Unique categories from all loaded articles
  const categories = useMemo(() => {
    const seen = new Set<string>()
    return articles.filter(a => {
      if (!a.category_slug || seen.has(a.category_slug)) return false
      seen.add(a.category_slug)
      return true
    }).map(a => ({ slug: a.category_slug!, name: a.category_name!, color: a.category_color! }))
  }, [articles])

  // Client-side filter + sort
  const displayArticles = useMemo(() => {
    let list = [...articles]
    if (activeCategory) {
      list = list.filter(a => a.category_slug === activeCategory)
    }
    if (sortBy === "views") {
      list.sort((a, b) => b.view_count - a.view_count)
    } else if (sortBy === "oldest") {
      list.sort((a, b) => new Date(a.published_at).getTime() - new Date(b.published_at).getTime())
    } else {
      list.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
    }
    return list
  }, [articles, activeCategory, sortBy])

  // Stats
  const totalViews = useMemo(() => articles.reduce((sum, a) => sum + Number(a.view_count || 0), 0), [articles])

  // Load more
  const loadMore = useCallback(async () => {
    if (loadingMore || !pagination.hasNextPage) return
    setLoadingMore(true)
    try {
      const nextPage = pagination.page + 1
      const res = await fetch(`/api/backend/home/profiles/${profile.id}/articles?page=${nextPage}&limit=${pagination.limit}`)
      const json = await res.json()
      if (json.success && json.data) {
        setArticles(prev => [...prev, ...json.data])
        setPagination(json.pagination)
      }
    } catch {
      // silently fail
    } finally {
      setLoadingMore(false)
    }
  }, [loadingMore, pagination, profile.id])

  const roleLabel = profile.role === "author" ? "Author" : profile.role === "editor" ? "Editor" : "Writer"

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      {/* ── Hero Section ── */}
      <div style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}>
        <div className="page-container py-10 sm:py-14">
          <div className="flex flex-col sm:flex-row gap-8 items-start">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden flex items-center justify-center text-4xl sm:text-5xl font-bold"
                style={{ background: "var(--accent-light)", color: "var(--accent)", boxShadow: "0 0 0 4px var(--accent)" }}>
                {profile.avatar_url ? (
                  <Image src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" width={144} height={144} unoptimized sizes="144px" />
                ) : (
                  profile.full_name?.charAt(0)?.toUpperCase() ?? "?"
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="font-display font-black leading-tight tracking-tight"
                  style={{ color: "var(--text-primary)", fontSize: "clamp(28px, 5vw, 40px)" }}>
                  {profile.full_name}
                </h1>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0"
                  style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>
                  {roleLabel}
                </span>
              </div>

              {profile.display_name && (
                <p className="text-sm mb-3" style={{ color: "var(--text-muted)" }}>
                  @{profile.display_name}
                </p>
              )}

              {profile.bio && (
                <p className="text-sm leading-relaxed mb-5 max-w-2xl" style={{ color: "var(--text-secondary)" }}>
                  {profile.bio}
                </p>
              )}

              {/* Stats Row */}
              <div className="flex flex-wrap items-center gap-4 mb-5 text-sm" style={{ color: "var(--text-muted)" }}>
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{pagination.total}</span>
                  article{pagination.total !== 1 ? "s" : ""}
                </span>
                {totalViews > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Eye size={14} />
                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{formatCount(totalViews)}</span>
                    views
                  </span>
                )}
                <span>Joined {joinedDate}</span>
              </div>

              {/* Social Links */}
              {(profile.instagram_profile || profile.twitter_profile || profile.linkedin_profile) && (
                <div className="flex flex-wrap gap-2">
                  {profile.instagram_profile && (
                    <a href={profile.instagram_profile} target="_blank" rel="noopener noreferrer"
                      title="Instagram"
                      className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                      style={{ background: "rgba(224,57,151,0.1)", color: "#E03993" }}>
                      <InstagramIcon size={16} />
                    </a>
                  )}
                  {profile.twitter_profile && (
                    <a href={profile.twitter_profile} target="_blank" rel="noopener noreferrer"
                      title="Twitter"
                      className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                      style={{ background: "var(--bg-subtle)", color: "var(--text-primary)" }}>
                      <TwitterIcon size={16} />
                    </a>
                  )}
                  {profile.linkedin_profile && (
                    <a href={profile.linkedin_profile} target="_blank" rel="noopener noreferrer"
                      title="LinkedIn"
                      className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                      style={{ background: "rgba(0,119,181,0.1)", color: "#0077B5" }}>
                      <LinkedinIcon size={16} />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Articles Section ── */}
      <div className="page-container py-8">
        {articles.length === 0 && !loadingMore ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">{"\uD83D\uDCF0"}</p>
            <h2 className="font-display font-bold text-display-sm mb-2" style={{ color: "var(--text-primary)" }}>
              No articles yet
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              This author hasn&apos;t published any articles yet.
            </p>
          </div>
        ) : (
          <>
            {/* Filter & Sort Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-2 flex-wrap">
                <SlidersHorizontal size={14} style={{ color: "var(--text-muted)" }} />
                <button onClick={() => setActiveCategory("")}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150"
                  style={{
                    background: !activeCategory ? "var(--text-primary)" : "var(--bg-surface)",
                    color: !activeCategory ? "var(--bg)" : "var(--text-secondary)",
                    border: `1px solid ${!activeCategory ? "var(--text-primary)" : "var(--border)"}`,
                  }}>
                  All
                </button>
                {categories.map(cat => (
                  <button key={cat.slug} onClick={() => setActiveCategory(prev => prev === cat.slug ? "" : cat.slug)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150"
                    style={{
                      background: activeCategory === cat.slug ? (cat.color ?? "var(--accent)") : "var(--bg-surface)",
                      color: activeCategory === cat.slug ? "#ffffff" : "var(--text-secondary)",
                      border: `1px solid ${activeCategory === cat.slug ? (cat.color ?? "var(--accent)") : "var(--border)"}`,
                    }}>
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg outline-none cursor-pointer"
                  style={{ background: "var(--bg-surface)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
                  <option value="newest">Newest first</option>
                  <option value="views">Most viewed</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>
            </div>

            {/* Count */}
            <p className="text-xs mb-6" style={{ color: "var(--text-muted)" }}>
              Showing {displayArticles.length} of {pagination.total} article{pagination.total !== 1 ? "s" : ""}
            </p>

            {/* Article Grid */}
            {displayArticles.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-4xl mb-3">{"\uD83D\uDD0D"}</p>
                <h3 className="font-display font-semibold text-lg mb-1" style={{ color: "var(--text-primary)" }}>
                  No articles in this category
                </h3>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Try selecting a different category or check back later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayArticles.map((article, i) => (
                  <ArticleCard key={article.id} article={article} featured={i === 0 && !activeCategory && sortBy === "newest"} />
                ))}
              </div>
            )}

            {/* Load More */}
            {pagination.hasNextPage && !activeCategory && (
              <div className="flex justify-center pt-10 pb-4">
                <button onClick={loadMore} disabled={loadingMore}
                  className="btn-ghost px-10 py-3 text-sm flex items-center gap-2 disabled:opacity-50">
                  {loadingMore ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 animate-spin"
                        style={{ borderColor: "var(--accent) transparent var(--accent) var(--accent)" }} />
                      Loading...
                    </>
                  ) : (
                    <>Load more articles <ArrowRight size={14} /></>
                  )}
                </button>
              </div>
            )}

            {/* End of list */}
            {!pagination.hasNextPage && articles.length > 0 && (
              <p className="text-center text-xs pt-8 pb-4" style={{ color: "var(--text-faint)" }}>
                You&apos;ve seen all {pagination.total} article{pagination.total !== 1 ? "s" : ""}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
