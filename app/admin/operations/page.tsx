"use client"

import dynamic from "next/dynamic"

const OperationsContent = dynamic(() => import("@/components/admin/OperationsContent"), {
  ssr: false,
  loading: () => (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 bg-muted rounded" />
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-lg" />
        ))}
      </div>
      <div className="h-80 bg-muted rounded-lg" />
    </div>
  ),
})

export default function OperationsPage() {
  return (
    <div className="space-y-8" style={{ maxWidth: "1400px" }}>
      <OperationsContent />
    </div>
  )
}
