"use client"

import { Suspense } from "react"
import dynamic from "next/dynamic"

const SiteAnalyticsContent = dynamic(() => import("@/components/admin/SiteAnalyticsContent"), {
  ssr: false,
  loading: () => (
    <div className="space-y-8" style={{ maxWidth: "1280px" }}>
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1" style={{ color: "var(--text-primary)" }}>Analytics</h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading analytics…</p>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(n => (
          <div key={n} className="rounded-2xl p-5 animate-pulse" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            <div className="skeleton h-3 w-20 rounded mb-3" />
            <div className="skeleton h-7 w-16 rounded mb-1" />
            <div className="skeleton h-3 w-24 rounded" />
          </div>
        ))}
      </div>
    </div>
  ),
})

export default function SiteAnalyticsPage() {
  return (
    <Suspense fallback={null}>
      <SiteAnalyticsContent />
    </Suspense>
  )
}
