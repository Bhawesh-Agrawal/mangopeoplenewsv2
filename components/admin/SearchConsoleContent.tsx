"use client"

import { useState, useEffect } from "react"
import { Search, ExternalLink, TrendingUp, TrendingDown, Target, AlertTriangle } from "lucide-react"
import {
  fetchGSCQueries,
  fetchGSCPages,
  fetchGSCOpportunities,
  type GSCQuery,
  type GSCPage,
  type GSCOpportunities,
} from "@/lib/admin/adminAnalyticsApi"

type Tab = "performance" | "queries" | "pages" | "opportunities"

const TABS: { value: Tab; label: string }[] = [
  { value: "performance", label: "Performance" },
  { value: "queries", label: "Queries" },
  { value: "pages", label: "Pages" },
  { value: "opportunities", label: "Opportunities" },
]

const PERIOD_OPTIONS = [
  { value: "3d", label: "3 days" },
  { value: "7d", label: "7 days" },
  { value: "28d", label: "28 days" },
  { value: "90d", label: "90 days" },
]

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

function formatCtr(ctr: number): string {
  return `${(ctr * 100).toFixed(1)}%`
}

function formatPosition(pos: number): string {
  return pos.toFixed(1)
}

export default function SearchConsoleContent() {
  const [tab, setTab] = useState<Tab>("performance")
  const [period, setPeriod] = useState("28d")
  const [queries, setQueries] = useState<GSCQuery[]>([])
  const [pages, setPages] = useState<GSCPage[]>([])
  const [opportunities, setOpportunities] = useState<GSCOpportunities | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [period])

  async function loadData() {
    setLoading(true)
    const [queriesData, pagesData, oppsData] = await Promise.all([
      fetchGSCQueries(period, 200),
      fetchGSCPages(period, 200),
      fetchGSCOpportunities(period),
    ])
    setQueries(queriesData)
    setPages(pagesData)
    setOpportunities(oppsData)
    setLoading(false)
  }

  const totalClicks = queries.reduce((s, q) => s + q.clicks, 0)
  const totalImpressions = queries.reduce((s, q) => s + q.impressions, 0)
  const avgCtr = queries.length > 0 ? queries.reduce((s, q) => s + q.ctr, 0) / queries.length : 0
  const avgPosition = queries.length > 0 ? queries.reduce((s, q) => s + q.position, 0) / queries.length : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Search Console</h1>
          <p className="text-sm text-muted-foreground">Google Search performance data</p>
        </div>
        <div className="flex gap-2">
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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Total Clicks</div>
          <div className="text-2xl font-bold">{formatNumber(totalClicks)}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Total Impressions</div>
          <div className="text-2xl font-bold">{formatNumber(totalImpressions)}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Average CTR</div>
          <div className="text-2xl font-bold">{formatCtr(avgCtr)}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Average Position</div>
          <div className="text-2xl font-bold">{formatPosition(avgPosition)}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        {TABS.map(t => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === t.value
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "queries" && (
        <div className="rounded-lg border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">Query</th>
                  <th className="text-right p-3 font-medium">Clicks</th>
                  <th className="text-right p-3 font-medium">Impressions</th>
                  <th className="text-right p-3 font-medium">CTR</th>
                  <th className="text-right p-3 font-medium">Position</th>
                </tr>
              </thead>
              <tbody>
                {queries.map((q, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="p-3 font-medium max-w-xs truncate">{q.query}</td>
                    <td className="p-3 text-right">{formatNumber(q.clicks)}</td>
                    <td className="p-3 text-right">{formatNumber(q.impressions)}</td>
                    <td className="p-3 text-right">{formatCtr(q.ctr)}</td>
                    <td className="p-3 text-right">{formatPosition(q.position)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "pages" && (
        <div className="rounded-lg border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">Page</th>
                  <th className="text-right p-3 font-medium">Clicks</th>
                  <th className="text-right p-3 font-medium">Impressions</th>
                  <th className="text-right p-3 font-medium">CTR</th>
                  <th className="text-right p-3 font-medium">Position</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((p, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="p-3 max-w-xs truncate">
                      <a href={p.page} target="_blank" rel="noopener noreferrer"
                        className="text-blue-500 hover:underline">
                        {p.page.replace("https://www.mangopeoplenews.com/", "/")}
                      </a>
                    </td>
                    <td className="p-3 text-right">{formatNumber(p.clicks)}</td>
                    <td className="p-3 text-right">{formatNumber(p.impressions)}</td>
                    <td className="p-3 text-right">{formatCtr(p.ctr)}</td>
                    <td className="p-3 text-right">{formatPosition(p.position)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "opportunities" && opportunities && (
        <div className="space-y-6">
          {/* High Impressions, Low CTR */}
          <div className="rounded-lg border bg-card">
            <div className="p-4 border-b flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h3 className="font-semibold">High Impressions, Low CTR</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">Query</th>
                    <th className="text-right p-3 font-medium">Impressions</th>
                    <th className="text-right p-3 font-medium">Clicks</th>
                    <th className="text-right p-3 font-medium">CTR</th>
                    <th className="text-right p-3 font-medium">Position</th>
                  </tr>
                </thead>
                <tbody>
                  {opportunities.highImpressionLowCtr.map((q, i) => (
                    <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="p-3 font-medium">{q.query}</td>
                      <td className="p-3 text-right">{formatNumber(q.impressions)}</td>
                      <td className="p-3 text-right">{formatNumber(q.clicks)}</td>
                      <td className="p-3 text-right text-amber-500">{formatCtr(q.ctr)}</td>
                      <td className="p-3 text-right">{formatPosition(q.position)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Positions 4-10 */}
          <div className="rounded-lg border bg-card">
            <div className="p-4 border-b flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-500" />
              <h3 className="font-semibold">Ranking Positions 4-10 (Almost on Page 1)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">Query</th>
                    <th className="text-right p-3 font-medium">Impressions</th>
                    <th className="text-right p-3 font-medium">Clicks</th>
                    <th className="text-right p-3 font-medium">CTR</th>
                    <th className="text-right p-3 font-medium">Position</th>
                  </tr>
                </thead>
                <tbody>
                  {opportunities.positions4to10.map((q, i) => (
                    <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="p-3 font-medium">{q.query}</td>
                      <td className="p-3 text-right">{formatNumber(q.impressions)}</td>
                      <td className="p-3 text-right">{formatNumber(q.clicks)}</td>
                      <td className="p-3 text-right">{formatCtr(q.ctr)}</td>
                      <td className="p-3 text-right text-blue-500">{formatPosition(q.position)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* No Clicks */}
          <div className="rounded-lg border bg-card">
            <div className="p-4 border-b flex items-center gap-2">
              <Search className="h-5 w-5 text-red-500" />
              <h3 className="font-semibold">Impressions but No Clicks</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">Query</th>
                    <th className="text-right p-3 font-medium">Impressions</th>
                    <th className="text-right p-3 font-medium">Position</th>
                  </tr>
                </thead>
                <tbody>
                  {opportunities.noClicks.map((q, i) => (
                    <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="p-3 font-medium">{q.query}</td>
                      <td className="p-3 text-right">{formatNumber(q.impressions)}</td>
                      <td className="p-3 text-right">{formatPosition(q.position)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
