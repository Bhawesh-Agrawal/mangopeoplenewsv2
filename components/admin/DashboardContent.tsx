"use client"

import { useState, useEffect } from "react"
import { Activity, Users, MousePointerClick, Eye, Clock, FileText, AlertTriangle, TrendingDown, ExternalLink } from "lucide-react"
import KPICard from "./KPICard"
import TrendChart from "./TrendChart"
import {
  fetchDashboardKPIs,
  fetchDashboardTrend,
  fetchTopArticles,
  fetchDecliningArticles,
  fetchHealth,
  type DashboardKPIs,
  type TrendPoint,
  type TopArticle,
  type DecliningArticle,
  type HealthStatus,
} from "@/lib/admin/adminAnalyticsApi"

const PERIOD_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
]

const METRIC_OPTIONS = [
  { value: "pageViews", label: "Page Views" },
  { value: "sessions", label: "Sessions" },
  { value: "activeUsers", label: "Unique Visitors" },
  { value: "engagedSessions", label: "Engaged Sessions" },
  { value: "bounceRate", label: "Bounce Rate" },
]

export default function DashboardContent() {
  const [period, setPeriod] = useState("30d")
  const [metric, setMetric] = useState("pageViews")
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null)
  const [trend, setTrend] = useState<TrendPoint[]>([])
  const [topArticles, setTopArticles] = useState<TopArticle[]>([])
  const [declining, setDeclining] = useState<DecliningArticle[]>([])
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [period])

  useEffect(() => {
    fetchDashboardTrend(metric, period).then(setTrend)
  }, [metric, period])

  async function loadData() {
    setLoading(true)
    const [kpisData, trendData, topData, decliningData, healthData] = await Promise.all([
      fetchDashboardKPIs(period),
      fetchDashboardTrend(metric, period),
      fetchTopArticles(period, 10),
      fetchDecliningArticles(10),
      fetchHealth(),
    ])
    setKpis(kpisData)
    setTrend(trendData)
    setTopArticles(topData)
    setDeclining(decliningData)
    setHealth(healthData)
    setLoading(false)
  }

  const trendSeries = [
    { key: "value", name: METRIC_OPTIONS.find(m => m.value === metric)?.label || "Value", color: "#3b82f6" },
  ]

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          {PERIOD_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setPeriod(opt.value)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                period === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KPICard
          title="Page Views"
          value={kpis?.pageViews.value ?? 0}
          change={kpis?.pageViews.change ?? 0}
          sparkline={kpis?.viewsTrend?.map(d => ({ date: d.date, value: d.pageViews }))}
          tooltip="Total page views in the selected period"
        />
        <KPICard
          title="Unique Visitors"
          value={kpis?.uniqueVisitors.value ?? 0}
          change={kpis?.uniqueVisitors.change ?? 0}
          tooltip="Unique active users in the selected period"
        />
        <KPICard
          title="Organic Clicks"
          value={kpis?.organicClicks.value ?? 0}
          change={kpis?.organicClicks.change ?? 0}
          tooltip="Clicks from Google Search results"
        />
        <KPICard
          title="Search Impressions"
          value={kpis?.searchImpressions.value ?? 0}
          change={kpis?.searchImpressions.change ?? 0}
          tooltip="Times your pages appeared in Google Search"
        />
        <KPICard
          title="Avg Engagement"
          value={kpis?.avgEngagementTime.value ?? 0}
          change={kpis?.avgEngagementTime.change ?? 0}
          format="time"
          tooltip="Average time users spent engaged with your content"
        />
        <KPICard
          title="Published"
          value={kpis?.publishedArticles.value ?? 0}
          change={0}
          tooltip="Total published articles"
        />
      </div>

      {/* Main Trend Chart */}
      <div className="rounded-lg border bg-card p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Traffic Trend</h3>
          <div className="flex gap-2">
            {METRIC_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setMetric(opt.value)}
                className={`px-3 py-1 text-xs rounded-full transition-colors ${
                  metric === opt.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <TrendChart data={trend} series={trendSeries} granularity={period === "today" ? "hourly" : "daily"} />
      </div>

      {/* Action Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performing Articles */}
        <div className="rounded-lg border bg-card">
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold">Top Performing Articles</h3>
          </div>
          <div className="divide-y">
            {topArticles.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No data available</div>
            ) : (
              topArticles.map((article, i) => (
                <div key={article.id} className="p-4 flex items-center gap-4 hover:bg-muted/50">
                  <span className="text-lg font-bold text-muted-foreground w-6">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <a
                      href={`/admin/analytics/${article.id}`}
                      className="font-medium hover:underline truncate block"
                    >
                      {article.title}
                    </a>
                    <div className="text-sm text-muted-foreground">
                      {article.category_name} · {article.period_views.toLocaleString()} views
                    </div>
                  </div>
                  <a
                    href={`/article/${article.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Declining Articles */}
        <div className="rounded-lg border bg-card">
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-500" />
              Articles Losing Traffic
            </h3>
          </div>
          <div className="divide-y">
            {declining.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No declining articles</div>
            ) : (
              declining.map(article => (
                <div key={article.id} className="p-4 flex items-center gap-4 hover:bg-muted/50">
                  <div className="flex-1 min-w-0">
                    <a
                      href={`/admin/analytics/${article.id}`}
                      className="font-medium hover:underline truncate block"
                    >
                      {article.title}
                    </a>
                    <div className="text-sm text-muted-foreground">
                      {article.previous_views.toLocaleString()} → {article.current_views.toLocaleString()} views
                    </div>
                  </div>
                  <span className="text-sm font-medium text-red-500">
                    {Number(article.change_pct).toFixed(1)}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Health Card */}
      {health && (
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="h-5 w-5" />
              <h3 className="text-lg font-semibold">System Health</h3>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm ${
              health.status === "healthy" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
              health.status === "idle" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" :
              "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            }`}>
              {health.status}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div>
              <div className="text-sm text-muted-foreground">Requests (5m)</div>
              <div className="text-xl font-bold">{(health.requestCount ?? 0).toLocaleString()}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">P95 Latency</div>
              <div className="text-xl font-bold">{health.p95Latency ?? 0}ms</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Last Checked</div>
              <div className="text-xl font-bold">{new Date(health.lastChecked).toLocaleTimeString()}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
