"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { TrendingUp, Clock, Eye } from "lucide-react"
import type { Article } from "@/lib/types"
import { timeAgo, formatCount } from "@/lib/utils"

type Period = "today" | "week" | "month" | "all"

const PERIODS: { key: Period; label: string; days: number | null }[] = [
  { key: "today", label: "Today", days: 1 },
  { key: "week", label: "This Week", days: 7 },
  { key: "month", label: "This Month", days: 30 },
  { key: "all", label: "All Time", days: 3650 },
]

function TrendingRow({ article, rank }: { article: Article; rank: number }) {
  return (
    <Link href={`/article/${article.slug}`}
      className="flex items-start gap-5 group py-5"
      style={{ borderBottom: "1px solid var(--border-muted)" }}>
      <span className="font-display text-2xl font-bold leading-none flex-shrink-0 w-9 pt-0.5 select-none"
        style={{ color: rank <= 3 ? "var(--accent)" : "var(--border)" }}>
        {String(rank).padStart(2, "0")}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          {article.category_name && (
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: article.category_color }}>
              {article.category_name}
            </span>
          )}
          {article.is_breaking && <span className="breaking-strip text-[9px]">● Breaking</span>}
        </div>
        <h2 className="text-base font-bold leading-snug line-clamp-2 transition-colors duration-150 group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}>
          {article.title}
        </h2>
        {(article.subtitle || article.excerpt) && (
          <p className="text-sm leading-relaxed mt-1.5 line-clamp-2 hidden sm:block"
            style={{ color: "var(--text-secondary)" }}>
            {article.subtitle || article.excerpt}
          </p>
        )}
        <div className="flex items-center gap-3 mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
          <span className="font-medium" style={{ color: "var(--text-secondary)" }}>{article.author_name}</span>
          <span className="flex items-center gap-1"><Clock size={10} />{timeAgo(article.published_at)}</span>
          <span>{article.reading_time} min</span>
          <span className="flex items-center gap-1"><Eye size={10} />{formatCount(article.view_count)}</span>
        </div>
      </div>
    </Link>
  )
}

function TrendingSkeleton() {
  return (
    <div className="space-y-0">
      {[1, 2, 3, 4, 5].map(n => (
        <div key={n} className="flex gap-5 py-5" style={{ borderBottom: "1px solid var(--border-muted)" }}>
          <div className="skeleton w-9 h-8 rounded flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3 w-16 rounded" />
            <div className="skeleton h-5 w-full rounded" />
            <div className="skeleton h-5 w-3/4 rounded" />
            <div className="skeleton h-3 w-48 rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function TrendingPage() {
  const [period, setPeriod] = useState<Period>("week")
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  const { days } = PERIODS.find(p => p.key === period)!

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    fetch(`/api/backend/articles/trending?limit=25&days=${days}`)
      .then(r => r.json())
      .then(res => {
        if (cancelled) return
        const data: Article[] = res.data ?? []
        setArticles(data)
      })
      .catch(() => {
        if (!cancelled) setArticles([])
      })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [days])

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <div className="page-container py-8">
        <div className="pb-5 mb-6" style={{ borderBottom: "3px solid var(--text-primary)" }}>
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={16} style={{ color: "var(--accent)" }} />
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                  Most Read
                </span>
              </div>
              <h1 className="font-display font-bold leading-none"
                style={{ fontSize: "clamp(28px, 5vw, 42px)", color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                Trending Stories
              </h1>
            </div>

            <div className="flex items-center gap-0"
              style={{ border: "1px solid var(--border)", borderRadius: "10px", overflow: "hidden" }}>
              {PERIODS.map(({ key, label }) => (
                <button key={key} onClick={() => setPeriod(key)}
                  className="px-4 py-2 text-xs font-semibold transition-all duration-150"
                  style={{
                    background: period === key ? "var(--text-primary)" : "transparent",
                    color: period === key ? "var(--bg)" : "var(--text-muted)",
                    borderRight: key !== "all" ? "1px solid var(--border)" : "none",
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <TrendingSkeleton />
        ) : articles.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-4xl mb-4">📈</p>
            <h2 className="text-base font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
              No trending stories for this period
            </h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Try a different time range.
            </p>
          </div>
        ) : (
          <div>
            {articles.map((article, i) => (
              <TrendingRow key={article.id} article={article} rank={i + 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
