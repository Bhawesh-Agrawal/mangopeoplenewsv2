"use client"

import { useEffect, useMemo } from "react"
import Link from "next/link"
import {
  Eye, TrendingUp, TrendingDown, Minus, FileText, Heart, MessageCircle,
  Users, AlertCircle, Clock, PenSquare, ArrowRight,
} from "lucide-react"
import { useAdmin } from "@/lib/admin/AdminContext"
import { formatCount } from "@/lib/utils"

function Delta({ current, previous }: { current: number; previous: number }) {
  if (!previous) return <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>—</span>
  const pct = ((current - previous) / previous) * 100
  const rounded = Math.round(pct)
  if (rounded === 0) return <span className="text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>0%</span>
  const positive = rounded > 0
  return (
    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold"
      style={{ color: positive ? "#16a34a" : "#ef4444" }}>
      {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {positive ? "+" : ""}{rounded}%
    </span>
  )
}

function StatCard({
  label, value, icon: Icon, sub, delta,
}: {
  label: string; value: number; icon: React.ElementType; sub: string;
  delta?: { current: number; previous: number } | null
}) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "var(--accent-light)" }}>
          <Icon size={16} style={{ color: "var(--accent)" }} />
        </div>
        {delta && <Delta current={delta.current} previous={delta.previous} />}
      </div>
      <p className="text-2xl font-bold mb-0.5" style={{ color: "var(--text-primary)" }}>{formatCount(value)}</p>
      <p className="text-xs font-semibold mb-0.5" style={{ color: "var(--text-primary)" }}>{label}</p>
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>{sub}</p>
    </div>
  )
}

function AlertCard({
  icon: Icon, label, count, href, color,
}: {
  icon: React.ElementType; label: string; count: number; href: string; color: string
}) {
  if (!count) return null
  return (
    <Link href={href}
      className="flex items-center gap-4 rounded-2xl p-4 transition-all hover:scale-[1.01]"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}12` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{label}</p>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{count} item{count !== 1 ? "s" : ""} need attention</p>
      </div>
      <ArrowRight size={14} style={{ color: "var(--text-muted)" }} />
    </Link>
  )
}

export default function AdminDashboard() {
  const { stats, statsLoading, statsError, fetchStats, fetchArticles, articles } = useAdmin()

  useEffect(() => {
    fetchStats()
    fetchArticles({ limit: 5, status: "published" })
  }, [])

  const weeklyViews = useMemo(() => {
    if (!stats?.viewsTrend?.length) return { current: 0, previous: 0 }
    const trend = stats.viewsTrend
    const last7 = trend.slice(-7)
    const prev7 = trend.slice(-14, -7)
    return {
      current: last7.reduce((s, d) => s + d.views, 0),
      previous: prev7.reduce((s, d) => s + d.views, 0),
    }
  }, [stats?.viewsTrend])

  const monthlyViews = useMemo(() => {
    if (!stats?.viewsTrend?.length) return { current: 0, previous: 0 }
    const trend = stats.viewsTrend
    const last30 = trend.slice(-30)
    const prev30 = trend.slice(-60, -30)
    return {
      current: last30.reduce((s, d) => s + d.views, 0),
      previous: prev30.reduce((s, d) => s + d.views, 0),
    }
  }, [stats?.viewsTrend])

  const engagementRate = useMemo(() => {
    if (!stats?.articles?.total_views) return 0
    return ((stats.articles.total_likes / stats.articles.total_views) * 100)
  }, [stats?.articles])

  const commentRate = useMemo(() => {
    if (!stats?.articles?.total_views) return 0
    return ((stats.articles.total_comments / stats.articles.total_views) * 100)
  }, [stats?.articles])

  const publicationCadence = useMemo(() => {
    if (!articles.length) return null
    const now = new Date()
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const thisWeek = articles.filter(a => a.published_at && new Date(a.published_at) >= oneWeekAgo).length
    const thisMonth = articles.filter(a => a.published_at && new Date(a.published_at) >= oneMonthAgo).length
    return { thisWeek, avgPerWeek: thisMonth ? (thisMonth / 4.3).toFixed(1) : "0" }
  }, [articles])

  const skeletonCard = (key: number) => (
    <div key={key} className="rounded-2xl p-5 animate-pulse" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <div className="skeleton w-9 h-9 rounded-xl mb-3" />
      <div className="skeleton h-7 w-16 rounded mb-1" />
      <div className="skeleton h-3 w-24 rounded" />
    </div>
  )

  return (
    <div className="space-y-8" style={{ maxWidth: "1280px" }}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1" style={{ color: "var(--text-primary)" }}>Dashboard</h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>Executive overview of your platform.</p>
      </div>

      {statsError && (
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}>
          {statsError}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading
          ? Array.from({ length: 8 }).map((_, i) => skeletonCard(i))
          : stats && (
            <>
              <StatCard
                label="Views this week"
                value={weeklyViews.current}
                icon={Eye}
                sub={`${formatCount(weeklyViews.previous)} last week`}
                delta={weeklyViews.previous ? { current: weeklyViews.current, previous: weeklyViews.previous } : null}
              />
              <StatCard
                label="Views this month"
                value={monthlyViews.current}
                icon={TrendingUp}
                sub={`${formatCount(monthlyViews.previous)} last month`}
                delta={monthlyViews.previous ? { current: monthlyViews.current, previous: monthlyViews.previous } : null}
              />
              <StatCard
                label="Engagement rate"
                value={Math.round(engagementRate * 10) / 10}
                icon={Heart}
                sub="likes per view"
              />
              <StatCard
                label="Comment rate"
                value={Math.round(commentRate * 10) / 10}
                icon={MessageCircle}
                sub="comments per view"
              />
              <StatCard
                label="Published articles"
                value={stats.articles?.published ?? 0}
                icon={FileText}
                sub={`${stats.articles?.drafts ?? 0} drafts`}
              />
              <StatCard
                label="Total views"
                value={stats.articles?.total_views ?? 0}
                icon={Eye}
                sub="all time"
              />
              <StatCard
                label="Registered users"
                value={stats.users?.total ?? 0}
                icon={Users}
                sub={`+${stats.users?.new_this_month ?? 0} this month`}
              />
              <StatCard
                label="Total likes"
                value={stats.articles?.total_likes ?? 0}
                icon={Heart}
                sub={`${formatCount(stats.articles?.total_comments ?? 0)} comments`}
              />
            </>
          )
        }
      </div>

      {!statsLoading && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AlertCard
            icon={AlertCircle}
            label="Pending comments"
            count={stats.pendingComments ?? 0}
            href="/admin/review"
            color="#f59e0b"
          />
          <AlertCard
            icon={PenSquare}
            label="Draft articles"
            count={stats.articles?.drafts ?? 0}
            href="/admin/articles"
            color="#8b5cf6"
          />
        </div>
      )}

      {!statsLoading && publicationCadence && (
        <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-3">
            <Clock size={15} style={{ color: "var(--accent)" }} />
            <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Publication cadence</h3>
          </div>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            <span className="font-bold" style={{ color: "var(--text-primary)" }}>{publicationCadence.thisWeek}</span> article{publicationCadence.thisWeek !== 1 ? "s" : ""} published this week
            <span className="mx-2" style={{ color: "var(--text-muted)" }}>·</span>
            average <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{publicationCadence.avgPerWeek}</span>/week over 30 days
          </p>
        </div>
      )}

      {stats?.recentActivity && stats.recentActivity.length > 0 && (
        <div className="rounded-2xl p-6" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Recent activity</h3>
            <Link href="/admin/analytics" className="flex items-center gap-1 text-xs font-semibold hover:opacity-70 transition-opacity" style={{ color: "var(--accent)" }}>
              Full analytics <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-4">
            {stats.recentActivity.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full flex-shrink-0 mt-2" style={{
                  background: item.type === "article_published" ? "#16a34a"
                    : item.type === "new_user" ? "#3b82f6"
                    : item.type === "new_comment" ? "#f59e0b"
                    : "#ef4444"
                }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm" style={{ color: "var(--text-primary)" }}>
                    <span className="font-semibold">{item.title}</span>
                    <span className="mx-1.5" style={{ color: "var(--text-muted)" }}>·</span>
                    <span style={{ color: "var(--text-muted)" }}>{item.description}</span>
                  </p>
                </div>
                <span className="text-[10px] whitespace-nowrap flex-shrink-0 mt-1" style={{ color: "var(--text-muted)" }}>
                  {new Date(item.timestamp).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
