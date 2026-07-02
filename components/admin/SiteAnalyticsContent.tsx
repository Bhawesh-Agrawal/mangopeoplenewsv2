"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import {
  Eye, TrendingUp, TrendingDown, Globe, BarChart3,
  Heart, MessageCircle,
} from "lucide-react"
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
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

const PERIODS: { key: Period; label: string; days: number }[] = [
  { key: "7",  label: "7 days",  days: 7 },
  { key: "30", label: "30 days", days: 30 },
  { key: "90", label: "90 days", days: 90 },
]

function DeltaBadge({ current, previous }: { current: number; previous: number }) {
  if (!previous) return <span className="text-xs" style={{ color: "var(--text-muted)" }}>—</span>
  const pct = ((current - previous) / previous) * 100
  const rounded = Math.round(pct)
  if (rounded === 0) return <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>0%</span>
  const positive = rounded > 0
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-semibold"
      style={{ color: positive ? "#16a34a" : "#ef4444" }}>
      {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {positive ? "+" : ""}{rounded}%
    </span>
  )
}

export default function SiteAnalyticsContent() {
  const { stats, statsLoading, fetchStats, fetchArticles, articles } = useAdmin()
  const [period, setPeriod] = useState<Period>("30")
  const [sortField, setSortField] = useState<"views" | "likes" | "engagement">("engagement")
  const [allArticles, setAllArticles] = useState<any[]>([])

  useEffect(() => {
    fetchStats()
    fetchArticles({ limit: 50, status: "published" })
  }, [])

  useEffect(() => {
    if (articles.length > 0) {
      setAllArticles(prev => {
        const ids = new Set(prev.map((a: any) => a.id))
        const newOnes = articles.filter((a: any) => !ids.has(a.id))
        return [...prev, ...newOnes]
      })
    }
  }, [articles])

  const periodDays = PERIODS.find(p => p.key === period)!.days

  const currentTrend = useMemo(() => {
    if (!stats?.viewsTrend?.length) return []
    return stats.viewsTrend.slice(-periodDays)
  }, [stats?.viewsTrend, periodDays])

  const previousTrend = useMemo(() => {
    if (!stats?.viewsTrend?.length) return []
    return stats.viewsTrend.slice(-periodDays * 2, -periodDays)
  }, [stats?.viewsTrend, periodDays])

  const currentViews = useMemo(() => currentTrend.reduce((s, d) => s + d.views, 0), [currentTrend])
  const previousViews = useMemo(() => previousTrend.reduce((s, d) => s + d.views, 0), [previousTrend])
  const avgViewsPerDay = useMemo(() => currentTrend.length ? Math.round(currentViews / currentTrend.length) : 0, [currentViews, currentTrend])
  const prevAvgViewsPerDay = useMemo(() => previousTrend.length ? Math.round(previousViews / previousTrend.length) : 0, [previousViews, previousTrend])
  const peakViews = useMemo(() => currentTrend.length ? Math.max(...currentTrend.map(d => d.views)) : 0, [currentTrend])
  const prevPeakViews = useMemo(() => previousTrend.length ? Math.max(...previousTrend.map(d => d.views)) : 0, [previousTrend])

  const siteEngagementRate = useMemo(() => {
    if (!stats?.articles?.total_views) return 0
    return (stats.articles.total_likes / stats.articles.total_views) * 100
  }, [stats?.articles])

  const siteCommentRate = useMemo(() => {
    if (!stats?.articles?.total_views) return 0
    return (stats.articles.total_comments / stats.articles.total_views) * 100
  }, [stats?.articles])

  const mergedChartData = useMemo(() => {
    const curr = currentTrend.map(d => ({
      date: new Date(d.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      views: d.views,
      previous: 0,
    }))
    const prev = previousTrend.map(d => ({
      date: new Date(d.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      views: 0,
      previous: d.views,
    }))
    return [...prev, ...curr]
  }, [currentTrend, previousTrend])

  const rankedArticles = useMemo(() => {
    const list = (stats?.topArticles ?? []).map((a: any) => ({
      ...a,
      engagementRate: a.view_count > 0 ? (a.like_count / a.view_count) * 100 : 0,
      commentRate: a.view_count > 0 ? (a.comment_count / a.view_count) * 100 : 0,
    }))
    if (sortField === "views") return [...list].sort((a: any, b: any) => b.view_count - a.view_count)
    if (sortField === "likes") return [...list].sort((a: any, b: any) => b.like_count - a.like_count)
    return [...list].sort((a: any, b: any) => b.engagementRate - a.engagementRate)
  }, [stats?.topArticles, sortField])

  const categoryPerf = useMemo(() => {
    if (!stats?.categoryStats?.length) return []
    return stats.categoryStats.map((c: any) => ({
      ...c,
      engagementRate: c.total_views > 0 ? (c.total_likes / c.total_views) * 100 : 0,
      avgViewsPerArticle: c.article_count > 0 ? Math.round(c.total_views / c.article_count) : 0,
    })).sort((a: any, b: any) => b.engagementRate - a.engagementRate)
  }, [stats?.categoryStats])

  const topReferrers = useMemo(() => {
    const refMap = new Map<string, number>()
    allArticles.forEach((a: any) => {
      if (a.top_referrers) {
        a.top_referrers.forEach((r: any) => {
          refMap.set(r.source, (refMap.get(r.source) ?? 0) + r.views)
        })
      }
    })
    return Array.from(refMap.entries())
      .map(([source, views]) => ({ source, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10)
  }, [allArticles])

  const articlesPublishedThisPeriod = useMemo(() => {
    const cutoff = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000)
    return allArticles.filter((a: any) => a.published_at && new Date(a.published_at) >= cutoff).length
  }, [allArticles, periodDays])

  const prevArticlesPublished = useMemo(() => {
    const now = new Date()
    const start = new Date(now.getTime() - periodDays * 2 * 24 * 60 * 60 * 1000)
    const end = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000)
    return allArticles.filter((a: any) => {
      if (!a.published_at) return false
      const d = new Date(a.published_at)
      return d >= start && d < end
    }).length
  }, [allArticles, periodDays])

  return (
    <div className="space-y-8" style={{ maxWidth: "1280px" }}>
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1" style={{ color: "var(--text-primary)" }}>Analytics</h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Traffic, content performance, and audience insights.</p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          {PERIODS.map(p => (
            <button key={p.key} onClick={() => setPeriod(p.key)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{ background: period === p.key ? "var(--text-primary)" : "transparent", color: period === p.key ? "var(--bg)" : "var(--text-muted)" }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: `Views (${periodDays}d)`, value: currentViews, delta: { current: currentViews, previous: previousViews }, sub: `${formatCount(previousViews)} prev period` },
          { label: "Avg views/day", value: avgViewsPerDay, delta: { current: avgViewsPerDay, previous: prevAvgViewsPerDay }, sub: `${formatCount(prevAvgViewsPerDay)} prev period` },
          { label: "Peak day", value: peakViews, delta: { current: peakViews, previous: prevPeakViews }, sub: `${formatCount(prevPeakViews)} prev period` },
          { label: "Published", value: articlesPublishedThisPeriod, delta: { current: articlesPublishedThisPeriod, previous: prevArticlesPublished }, sub: `${prevArticlesPublished} prev period` },
        ].map(({ label, value, delta, sub }) => (
          <div key={label} className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</span>
              <DeltaBadge current={delta.current} previous={delta.previous} />
            </div>
            <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{formatCount(value)}</p>
            <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>{sub}</p>
          </div>
        ))}
      </div>

      {mergedChartData.length > 0 && (
        <div className="rounded-2xl p-6" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={15} style={{ color: "var(--accent)" }} />
            <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Traffic trends</h3>
            <span className="text-[11px] ml-2" style={{ color: "var(--text-muted)" }}>
              solid = current · dashed = previous
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mergedChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="currentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} tickLine={false} axisLine={false} tickFormatter={formatCount} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: "12px", fontSize: "12px" }}
                  labelStyle={{ color: "var(--text-primary)", fontWeight: 600 }}
                  formatter={(value) => [formatCount(Number(value)), "Views"]}
                />
                <Area type="monotone" dataKey="previous" stroke="var(--text-muted)" strokeWidth={1.5} strokeDasharray="4 4" fill="none" name="Previous" />
                <Area type="monotone" dataKey="views" stroke="var(--accent)" strokeWidth={2} fill="url(#currentGrad)" name="Current" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="rounded-2xl p-6" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <BarChart3 size={15} style={{ color: "var(--accent)" }} />
            <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Content performance</h3>
            <span className="text-[11px] ml-1" style={{ color: "var(--text-muted)" }}>
              site avg like rate: {siteEngagementRate.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-center gap-1 p-0.5 rounded-lg" style={{ background: "var(--bg-subtle)" }}>
            {([
              { key: "engagement" as const, label: "Engagement" },
              { key: "views" as const, label: "Views" },
              { key: "likes" as const, label: "Likes" },
            ]).map(s => (
              <button key={s.key} onClick={() => setSortField(s.key)}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all"
                style={{
                  background: sortField === s.key ? "var(--bg-surface)" : "transparent",
                  color: sortField === s.key ? "var(--text-primary)" : "var(--text-muted)",
                  boxShadow: sortField === s.key ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["#", "Article", "Views", "Likes", "Like Rate", "Comment Rate", "Category"].map(h => (
                  <th key={h} className="text-left px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rankedArticles.map((a: any, i: number) => {
                const aboveAvg = a.engagementRate > siteEngagementRate
                return (
                  <tr key={a.id} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td className="px-3 py-3 text-xs font-bold" style={{ color: "var(--text-muted)" }}>{i + 1}</td>
                    <td className="px-3 py-3">
                      <Link href={`/admin/analytics/${a.id}`} className="group">
                        <p className="font-medium text-sm group-hover:underline line-clamp-1 max-w-xs" style={{ color: "var(--text-primary)" }}>{a.title}</p>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-xs" style={{ color: "var(--text-muted)" }}>{formatCount(a.view_count)}</td>
                    <td className="px-3 py-3 text-xs" style={{ color: "var(--text-muted)" }}>{formatCount(a.like_count)}</td>
                    <td className="px-3 py-3">
                      <span className="text-xs font-semibold" style={{ color: aboveAvg ? "#16a34a" : "var(--text-muted)" }}>
                        {a.engagementRate.toFixed(1)}%
                        {aboveAvg && <span className="ml-1 text-[10px]">↑</span>}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs" style={{ color: "var(--text-muted)" }}>{a.commentRate.toFixed(1)}%</td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: a.category_color || "var(--accent)" }} />
                        {a.category_name}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {categoryPerf.length > 0 && (
          <div className="rounded-2xl p-6" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-3 h-3 rounded-full" style={{ background: "var(--accent)" }} />
              <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Category engagement</h3>
            </div>
            <div className="space-y-4">
              {categoryPerf.map((c: any) => (
                <div key={c.slug}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color || "var(--accent)" }} />
                      <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{c.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>{c.article_count} articles</span>
                      <span className="text-xs font-semibold" style={{ color: c.engagementRate > siteEngagementRate ? "#16a34a" : "var(--text-muted)" }}>
                        {c.engagementRate.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg-subtle)" }}>
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(c.engagementRate * 20, 100)}%`, background: c.color || "var(--accent)" }} />
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{formatCount(c.total_views)} views</span>
                    <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>~{formatCount(c.avgViewsPerArticle)} avg/article</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {topReferrers.length > 0 && (
          <div className="rounded-2xl p-6" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            <div className="flex items-center gap-2 mb-5">
              <Globe size={15} style={{ color: "var(--accent)" }} />
              <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Top referrer sources</h3>
            </div>
            <div className="space-y-3">
              {topReferrers.map((r) => {
                const max = topReferrers[0]?.views ?? 1
                const pct = Math.round((r.views / max) * 100)
                return (
                  <div key={r.source}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium truncate max-w-[180px]" style={{ color: "var(--text-primary)" }}>{r.source}</span>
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
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-2">
            <Heart size={14} style={{ color: "var(--accent)" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Engagement rate</span>
          </div>
          <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{siteEngagementRate.toFixed(1)}%</p>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>likes per view</p>
        </div>
        <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-2">
            <MessageCircle size={14} style={{ color: "var(--accent)" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Comment rate</span>
          </div>
          <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{siteCommentRate.toFixed(1)}%</p>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>comments per view</p>
        </div>
        <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-2">
            <Eye size={14} style={{ color: "var(--accent)" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Total views</span>
          </div>
          <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{formatCount(stats?.articles?.total_views ?? 0)}</p>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>all time</p>
        </div>
        <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 size={14} style={{ color: "var(--accent)" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Total articles</span>
          </div>
          <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{stats?.articles?.published ?? 0}</p>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>published</p>
        </div>
      </div>
    </div>
  )
}
