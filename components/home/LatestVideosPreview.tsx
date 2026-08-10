"use client"

import Link from "next/link"
import { Video } from "lucide-react"
import VideoCard from "@/components/video/VideoCard"
import type { VideoArticle } from "@/lib/types"

interface LatestVideosPreviewProps {
  videos: VideoArticle[]
}

export default function LatestVideosPreview({ videos }: LatestVideosPreviewProps) {
  if (!videos || videos.length === 0) return null

  return (
    <section className="page-container pt-6 md:pt-8 pb-2 overflow-hidden">
      <div className="flex items-center justify-between mb-5 pb-3" style={{ borderBottom: "2px solid var(--border)" }}>
        <div className="flex items-center gap-2">
          <Video size={18} style={{ color: "var(--accent)" }} />
          <h2 className="text-display-lg font-bold tracking-tight uppercase" style={{ color: "var(--text-primary)" }}>
            Latest Mango Lens
          </h2>
        </div>
        <Link href="/videos"
          className="text-xs font-bold tracking-wide uppercase hover:opacity-70 transition-opacity"
          style={{ color: "var(--accent)" }}>
          See all →
        </Link>
      </div>

      {/* Mobile: horizontal scroll */}
      <div className="md:hidden flex gap-3 overflow-x-auto scrollbar-none snap-x snap-mandatory -mx-4 px-4 pb-2">
        {videos.map((video) => (
          <div key={video.id} className="snap-start shrink-0 w-56">
            <VideoCard video={video} size="small" />
          </div>
        ))}
      </div>

      {/* Desktop: grid */}
      <div className="hidden md:grid md:grid-cols-3 xl:grid-cols-4 gap-5">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} size="normal" />
        ))}
      </div>
    </section>
  )
}
