"use client"

import { useState, useMemo } from "react"
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts"

interface TrendChartProps {
  data: { date: string; [key: string]: any }[]
  series: { key: string; name: string; color: string; type?: "line" | "area" }[]
  title?: string
  granularity?: "daily" | "hourly"
}

function formatDate(dateStr: string, granularity: string): string {
  if (granularity === "hourly") {
    const d = new Date(dateStr)
    return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  }
  const d = new Date(dateStr)
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function formatNumber(value: number | undefined): string {
  if (value == null) return "0"
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`
  return value.toLocaleString()
}

export default function TrendChart({ data, series, title, granularity = "daily" }: TrendChartProps) {
  const [activeSeries, setActiveSeries] = useState<Set<string>>(
    new Set(series.map(s => s.key))
  )

  const formattedData = useMemo(() =>
    data.map(d => ({
      ...d,
      dateLabel: formatDate(d.date, granularity),
    })),
    [data, granularity]
  )

  const toggleSeries = (key: string) => {
    setActiveSeries(prev => {
      const next = new Set(prev)
      if (next.has(key)) {
        if (next.size > 1) next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  return (
    <div className="rounded-lg border bg-card p-4">
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <div className="flex gap-2">
            {series.map(s => (
              <button
                key={s.key}
                onClick={() => toggleSeries(s.key)}
                className={`px-3 py-1 text-xs rounded-full transition-colors ${
                  activeSeries.has(s.key)
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={formattedData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              {series.map(s => (
                <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={s.color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="dateLabel"
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatNumber}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value) => [formatNumber(Number(value))]}
              labelStyle={{ color: "hsl(var(--foreground))" }}
            />
            {series.map(s => (
              activeSeries.has(s.key) && (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  stroke={s.color}
                  strokeWidth={2}
                  fill={`url(#grad-${s.key})`}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              )
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
