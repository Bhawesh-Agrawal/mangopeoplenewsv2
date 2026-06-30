"use client"

import { use } from "react"
import { Suspense } from "react"
import dynamic from "next/dynamic"

const ArticleAnalyticsContent = dynamic(() => import("@/components/admin/ArticleAnalyticsContent"), {
  ssr: false,
  loading: () => (
    <div className="space-y-6" style={{ maxWidth: "1280px" }}>
      <div className="flex items-center gap-4">
        <div className="skeleton h-10 w-20 rounded-xl" />
        <div className="flex-1">
          <div className="skeleton h-4 w-32 rounded mb-2" />
          <div className="skeleton h-6 w-64 rounded" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 animate-pulse">
        {[1, 2, 3, 4, 5, 6].map(n => (
          <div key={n} className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            <div className="skeleton w-8 h-8 rounded-xl mb-3" />
            <div className="skeleton h-7 w-16 rounded mb-1" />
            <div className="skeleton h-3 w-20 rounded" />
          </div>
        ))}
      </div>
    </div>
  ),
})

export default function AdminArticleAnalytics({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return (
    <Suspense fallback={null}>
      <ArticleAnalyticsContent id={id} />
    </Suspense>
  )
}
