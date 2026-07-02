"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import {
  ArrowLeft, Eye, Heart, MessageCircle, ExternalLink, Globe,
  TrendingUp, TrendingDown, Calendar, Clock, BarChart3, Zap,
} from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts"
import { useAdmin } from "@/lib/admin/AdminContext"
import { formatCount } from "@/lib/utils"

// Suppress Recharts React 19 calc() warnings
if (typeof console !== "undefined") {
  const originalError = console.error
  console.error = (...args: any[]) => {
    if (typeof args[0] === "string" && args[0].includes("Unexpected value calc") && args[0].includes("parsing")) {
      return
    }
    originalError(...args)
  }
}

type Period = "7" | "30" | "90"

const PERIODS: { key: Period; label: string }[] = [
  { key: "7",  label: "Last 7 days" },
  { key: "30", label: "Last 30 days" },
  { key: "90", label: "Last 90 days" },
]

export default function ArticleAnalyticsContent({ id }: { id: string }) {
  const { fetchAnalytics, analyticsCache, articles, stats } = useAdmin()

  const [period, setPeriod] = useState<Period>("30")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const data = id ? analyticsCache[id] : null
  const articleMeta = articles.find(a => a.id === id)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(null)
    fetchAnalytics(id, period)
      .then(result => { if (!result) setError("Could not load analytics for this article.") })
      .catch(() => setError("Failed to load analytics."))
      .finally(() => setLoading(false))
  }, [id, period])

  const siteAvgLikeRate = useMemo(() => {
    if (!stats?.articles?.total_views) return 0
    return (stats.articles.total_likes / stats.articles.total_views) * 100
  }, [stats?.articles])

  const siteAvgCommentRate = useMemo(() => {
    if (!stats?.articles?.total_views) return 0
    return (stats.articles.total_comments / stats.articles.total_views) * 100
  }, [stats?.articles])

  const articleLikeRate = useMemo(() => {
    if (!data?.view_count) return 0
    return (data.like_count / data.view_count) * 100
  }, [data])

  const articleCommentRate = useMemo(() => {
    if (!data?.view_count) return 0
    return (data.comment_count / data.view_count) * 100
  }, [data])

  const velocity = useMemo(() => {
    if (!data) return null
    const todayViews = data.views_today ?? 0
    const weekAvg = data.views_week ? data.views_week / 7 : 0
    if (!weekAvg) return null
    const pct = Math.round(((todayViews - weekAvg) / weekAvg) * 100)
    return { todayViews, weekAvg: Math.round(weekAvg), pct }
  }, [data])

  const ranking = useMemo(() => {
    if (!stats?.topArticles?.length || !id) return null
    const sorted = [...stats.topArticles].sort((a: any, b: any) => b.view_count - a.view_count)
    const pos = sorted.findIndex((a: any) => a.id === id)
    return pos >= 0 ? { position: pos + 1, total: sorted.length } : null
  }, [stats?.topArticles, id])

  if (!id) {
    return (
      <div className="text-center py-20">
        <p style={{ color: "var(--text-muted)" }}>No article selected.</p>
        <Link href="/admin/articles" className="text-sm mt-2 block" style={{ color: "var(--accent)" }}>
          {"\u2190"} Back to articles
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6" style={{ maxWidth: "1280px" }}>
      <div className="flex items-start gap-4">
        <Link href="/admin/articles"
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)] flex-shrink-0 mt-0.5"
          style={{ color: "var(--text-muted)", border: "1px solid var(--border)" }}>
          <ArrowLeft size={14} /> Back
        </Link>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--accent)" }}>Article Analytics</p>
          <h1 className="text-xl font-bold tracking-tight line-clamp-2" style={{ color: "var(--text-primary)" }}>
            {loading ? "Loading\u2026" : (data as any)?.title ?? articleMeta?.title ?? "Article"}
          </h1>
          {articleMeta?.slug && (
            <Link href={`/article/${articleMeta.slug}`} target="_blank" className="inline-flex items-center gap-1 text-xs mt-1 hover:underline" style={{ color: "var(--text-muted)" }}>
              View article <ExternalLink size={10} />
            </Link>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl flex-shrink-0" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          {PERIODS.map(p => (
            <button key={p.key} onClick={() => setPeriod(p.key)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{ background: period === p.key ? "var(--text-primary)" : "transparent", color: period === p.key ? "var(--bg)" : "var(--text-muted)" }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}>
          {error}
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              <div className="skeleton w-8 h-8 rounded-xl mb-3" />
              <div className="skeleton h-7 w-16 rounded mb-1" />
              <div className="skeleton h-3 w-20 rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: "Total Views",  value: data.view_count,       icon: Eye },
              { label: "Today",        value: data.views_today ?? 0, icon: TrendingUp },
              { label: "This Week",    value: data.views_week ?? 0,  icon: Calendar },
              { label: "This Month",   value: data.views_month ?? 0, icon: Clock },
              { label: "Likes",        value: data.like_count,       icon: Heart },
              { label: "Comments",     value: data.comment_count,    icon: MessageCircle },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: "var(--accent-light)" }}>
                  <Icon size={16} style={{ color: "var(--accent)" }} />
                </div>
                <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{formatCount(Number(value ?? 0))}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {velocity && (
              <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <Zap size={15} style={{ color: velocity.pct >= 0 ? "#16a34a" : "#ef4444" }} />
                  <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Velocity</h3>
                </div>
                <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
                  {formatCount(velocity.todayViews)} <span className="text-sm font-normal" style={{ color: "var(--text-muted)" }}>today</span>
                </p>
                <p className="text-xs mt-1" style={{ color: velocity.pct >= 0 ? "#16a34a" : "#ef4444" }}>
                  {velocity.pct >= 0 ? "+" : ""}{velocity.pct}% vs avg {velocity.weekAvg}/day this week
                </p>
              </div>
            )}

            {ranking && (
              <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 size={15} style={{ color: "var(--accent)" }} />
                  <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Ranking</h3>
                </div>
                <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
                  #{ranking.position} <span className="text-sm font-normal" style={{ color: "var(--text-muted)" }}>/ {ranking.total}</span>
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                  out of published articles by views
                </p>
              </div>
            )}

            <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2 mb-3">
                <Heart size={15} style={{ color: articleLikeRate > siteAvgLikeRate ? "#16a34a" : "var(--text-muted)" }} />
                <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Engagement</h3>
              </div>
              <div className="space-y-2.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>Like rate</span>
                    <span className="text-xs font-semibold" style={{ color: articleLikeRate > siteAvgLikeRate ? "#16a34a" : "var(--text-primary)" }}>
                      {articleLikeRate.toFixed(1)}%
                      {articleLikeRate > siteAvgLikeRate && <span className="ml-1 text-[10px]">↑ above avg</span>}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden relative" style={{ background: "var(--bg-subtle)" }}>
                    <div className="h-full rounded-full absolute" style={{
                      width: "100%",
                      background: "var(--border)",
                      opacity: 0.5,
                    }} />
                    <div className="h-full rounded-full relative z-10 transition-all duration-500" style={{
                      width: `${Math.min((articleLikeRate / Math.max(siteAvgLikeRate * 2, 1)) * 100, 100)}%`,
                      background: articleLikeRate > siteAvgLikeRate ? "#16a34a" : "var(--accent)",
                    }} />
                    <div className="absolute top-0 h-full w-px z-20" style={{
                      left: `${Math.min((siteAvgLikeRate / Math.max(siteAvgLikeRate * 2, 1)) * 100, 100)}%`,
                      background: "var(--text-muted)",
                    }} title={`Site avg: ${siteAvgLikeRate.toFixed(1)}%`} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>Comment rate</span>
                    <span className="text-xs font-semibold" style={{ color: articleCommentRate > siteAvgCommentRate ? "#16a34a" : "var(--text-primary)" }}>
                      {articleCommentRate.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg-subtle)" }}>
                    <div className="h-full rounded-full transition-all duration-500" style={{
                      width: `${Math.min((articleCommentRate / Math.max(siteAvgCommentRate * 2, 1)) * 100, 100)}%`,
                      background: articleCommentRate > siteAvgCommentRate ? "#16a34a" : "#f59e0b",
                    }} />
                  </div>
                </div>
                <div className="pt-2 flex items-center justify-between" style={{ borderTop: "1px solid var(--border)" }}>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>Site avg like rate</span>
                  <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{siteAvgLikeRate.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          {data.views_by_day && data.views_by_day.length > 0 && (
            <div className="rounded-2xl p-6" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2 mb-5">
                <Calendar size={15} style={{ color: "var(--accent)" }} />
                <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Views over time</h3>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.views_by_day.map((d: any) => ({
                    ...d,
                    label: new Date(d.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
                  }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} tickFormatter={formatCount} />
                    <Tooltip
                      contentStyle={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: "12px", fontSize: "12px" }}
                      labelStyle={{ color: "var(--text-primary)", fontWeight: 600 }}
                      itemStyle={{ color: "var(--text-muted)" }}
                      formatter={(value) => [formatCount(Number(value)), "Views"]}
                    />
                    <Bar dataKey="views" fill="var(--accent)" radius={[4, 4, 0, 0]} barSize={data.views_by_day.length > 20 ? 6 : 16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.top_referrers && data.top_referrers.length > 0 && (
              <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2 mb-4">
                  <Globe size={14} style={{ color: "var(--accent)" }} />
                  <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Top referrers</h3>
                </div>
                <div className="space-y-3">
                  {data.top_referrers.map((r: any) => {
                    const max = data.top_referrers[0]?.views ?? 1
                    const pct = Math.round((r.views / max) * 100)
                    return (
                      <div key={r.source}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium truncate max-w-[160px]" style={{ color: "var(--text-primary)" }}>{r.source}</span>
                          <span className="text-xs flex-shrink-0 ml-2" style={{ color: "var(--text-muted)" }}>{formatCount(r.views)}</span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg-subtle)" }}>
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: "var(--accent)" }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={14} style={{ color: "var(--accent)" }} />
                <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Summary</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>Total engagement</span>
                  <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                    {formatCount((data.like_count ?? 0) + (data.comment_count ?? 0))}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>Views today</span>
                  <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{formatCount(data.views_today ?? 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>Views this week</span>
                  <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{formatCount(data.views_week ?? 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>Views this month</span>
                  <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{formatCount(data.views_month ?? 0)}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
