"use client"

import { useMemo } from "react"
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react"

interface KPICardProps {
  title: string
  value: number
  change: number
  format?: "number" | "decimal" | "percent" | "time"
  sparkline?: { date: string; value: number }[]
  tooltip?: string
}

function formatValue(value: number, format: string): string {
  switch (format) {
    case "percent":
      return `${(value * 100).toFixed(1)}%`
    case "decimal":
      return value.toFixed(1)
    case "time":
      const mins = Math.floor(value / 60)
      const secs = Math.floor(value % 60)
      return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
    default:
      if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
      if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`
      return value.toLocaleString()
  }
}

function MiniSparkline({ data }: { data: { date: string; value: number }[] }) {
  if (!data || data.length < 2) return null

  const max = Math.max(...data.map(d => d.value))
  const min = Math.min(...data.map(d => d.value))
  const range = max - min || 1

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100
    const y = 100 - ((d.value - min) / range) * 80 - 10
    return `${x},${y}`
  }).join(" ")

  return (
    <svg viewBox="0 0 100 100" className="w-full h-8" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-blue-500"
      />
    </svg>
  )
}

export default function KPICard({ title, value, change, format = "number", sparkline, tooltip }: KPICardProps) {
  const changeColor = change > 0 ? "text-green-500" : change < 0 ? "text-red-500" : "text-muted-foreground"
  const ChangeIcon = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus

  return (
    <div className="rounded-lg border bg-card p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{title}</span>
        {tooltip && (
          <span className="text-xs text-muted-foreground cursor-help" title={tooltip}>?</span>
        )}
      </div>
      <div className="text-2xl font-bold">{formatValue(value, format)}</div>
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-1 text-sm ${changeColor}`}>
          <ChangeIcon className="h-4 w-4" />
          <span>{Math.abs(change).toFixed(1)}%</span>
        </div>
        {sparkline && sparkline.length > 0 && (
          <div className="w-16">
            <MiniSparkline data={sparkline} />
          </div>
        )}
      </div>
    </div>
  )
}
