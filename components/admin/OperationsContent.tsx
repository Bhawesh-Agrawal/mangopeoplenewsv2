"use client"

import { useState, useEffect } from "react"
import { Activity, AlertTriangle, Server, Clock } from "lucide-react"
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts"
import {
  fetchOperationsHealth,
  type OperationsHealth,
} from "@/lib/admin/adminAnalyticsApi"

const DURATION_OPTIONS = [
  { value: 30, label: "30 min" },
  { value: 60, label: "1 hour" },
  { value: 360, label: "6 hours" },
  { value: 1440, label: "24 hours" },
]

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

export default function OperationsContent() {
  const [duration, setDuration] = useState(60)
  const [data, setData] = useState<OperationsHealth | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [duration])

  async function loadData() {
    setLoading(true)
    const healthData = await fetchOperationsHealth()
    setData(healthData)
    setLoading(false)
  }

  const timeline = data?.requests?.timeline ?? []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Operations</h1>
          <p className="text-sm text-muted-foreground">Cloud Run service health and performance</p>
        </div>
        <div className="flex gap-2">
          {DURATION_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setDuration(opt.value)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                duration === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-3 h-3 rounded-full ${
              data?.health?.status === "healthy" ? "bg-green-500" :
              data?.health?.status === "idle" ? "bg-yellow-500" : "bg-red-500"
            }`} />
            <span className="font-semibold">Service Status</span>
          </div>
          <div className="text-3xl font-bold capitalize">{data?.health?.status ?? "Unknown"}</div>
          <div className="text-sm text-muted-foreground mt-1">
            Last checked: {data?.health?.lastChecked ? new Date(data.health.lastChecked).toLocaleTimeString() : "—"}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <Activity className="h-5 w-5 text-blue-500" />
            <span className="font-semibold">Requests (5m)</span>
          </div>
          <div className="text-3xl font-bold">{formatNumber(data?.health?.requestCount ?? 0)}</div>
          <div className="text-sm text-muted-foreground mt-1">
            P95 latency: {data?.health?.p95Latency ?? 0}ms
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <span className="font-semibold">Error Rate</span>
          </div>
          <div className="text-3xl font-bold">{data?.errors?.errorRate ?? 0}%</div>
          <div className="text-sm text-muted-foreground mt-1">
            {formatNumber(data?.errors?.errors ?? 0)} errors / {formatNumber(data?.errors?.total ?? 0)} total
          </div>
        </div>
      </div>

      {/* Request Timeline Chart */}
      {timeline.length > 0 && (
        <div className="rounded-lg border bg-card p-4">
          <h3 className="text-lg font-semibold mb-4">Requests Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradRequests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(t) => new Date(t).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                />
                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelFormatter={(t) => new Date(t).toLocaleString()}
                />
                <Area
                  type="monotone"
                  dataKey="requests"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#gradRequests)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Error Breakdown */}
      {data?.errors?.breakdown && Object.keys(data.errors.breakdown).length > 0 && (
        <div className="rounded-lg border bg-card p-4">
          <h3 className="text-lg font-semibold mb-4">Error Breakdown by Status Class</h3>
          <div className="space-y-3">
            {Object.entries(data.errors.breakdown).map(([code, count]) => (
              <div key={code} className="flex items-center gap-4">
                <span className={`w-12 text-sm font-mono font-bold ${
                  code.startsWith("2") ? "text-green-500" :
                  code.startsWith("4") ? "text-amber-500" :
                  "text-red-500"
                }`}>
                  {code}
                </span>
                <div className="flex-1 h-6 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      code.startsWith("2") ? "bg-green-500" :
                      code.startsWith("4") ? "bg-amber-500" :
                      "bg-red-500"
                    }`}
                    style={{
                      width: `${Math.min(100, (count / (data.errors.total || 1)) * 100)}%`
                    }}
                  />
                </div>
                <span className="text-sm font-medium w-16 text-right">{formatNumber(count)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
