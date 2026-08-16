"use client"

import dynamic from "next/dynamic"

const SearchConsoleContent = dynamic(() => import("@/components/admin/SearchConsoleContent"), {
  ssr: false,
  loading: () => (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 bg-muted rounded" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-muted rounded-lg" />
        ))}
      </div>
      <div className="h-96 bg-muted rounded-lg" />
    </div>
  ),
})

export default function SearchConsolePage() {
  return (
    <div className="space-y-8" style={{ maxWidth: "1400px" }}>
      <SearchConsoleContent />
    </div>
  )
}
