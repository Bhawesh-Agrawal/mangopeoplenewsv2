"use client"

import Link from "next/link"
import { Play, Clock, Film, ExternalLink } from "lucide-react"
import type { VideoArticle } from "@/lib/types"
import { timeAgo } from "@/lib/utils"
import { getVideoThumbnail, formatDuration } from "@/lib/videoUtils"

interface LinkedVideoFooterProps {
  videos: VideoArticle[]
}

export default function LinkedVideoFooter({ videos }: LinkedVideoFooterProps) {
  if (!videos || videos.length === 0) return null

  return (
    <div
      className="mt-12 pt-8"
      style={{ borderTop: "1px solid var(--border)" }}
    >
      <div className="flex items-center gap-2 mb-5">
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center"
          style={{ background: "var(--accent-light)", color: "var(--accent)" }}
        >
          <Film size={14} />
        </div>
        <div>
          <h3
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Prefer watching?
          </h3>
          <p
            className="text-[11px] mt-0.5"
            style={{ color: "var(--text-secondary)" }}
          >
            {videos.length === 1
              ? "This article has a video version — watch it now"
              : `This article has ${videos.length} video versions`}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {videos.map((video) => (
          <LinkedVideoCard key={video.id} video={video} />
        ))}
      </div>
    </div>
  )
}

function LinkedVideoCard({ video }: { video: VideoArticle }) {
  const thumbnail =
    video.cover_image ||
    getVideoThumbnail(video.video_url, video.video_provider) ||
    undefined

  return (
    <Link
      href={`/video/${video.slug}`}
      className="group block rounded-2xl overflow-hidden transition-shadow hover:shadow-lg"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
      }}
    >
      <div
        className="relative w-full"
        style={{ aspectRatio: "16/9", background: "var(--bg-muted)" }}
      >
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, var(--bg-subtle), var(--bg-muted))" }}
          >
            <Film size={36} style={{ color: "var(--text-muted)" }} />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 group-hover:scale-110"
            style={{
              background: "rgba(200,130,10,0.9)",
              color: "#fff",
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            }}
          >
            <Play size={24} fill="currentColor" className="ml-1" />
          </div>
        </div>
        {video.video_duration != null && video.video_duration > 0 && (
          <div
            className="absolute bottom-3 right-3 px-2 py-1 rounded text-[11px] font-bold"
            style={{ background: "rgba(0,0,0,0.75)", color: "#fff" }}
          >
            {formatDuration(video.video_duration)}
          </div>
        )}
        {video.category_name && (
          <div
            className="absolute top-3 left-3 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide"
            style={{
              background: video.category_color || "var(--accent)",
              color: "#fff",
            }}
          >
            {video.category_name}
          </div>
        )}
      </div>

      <div className="p-4">
        <h4
          className="text-base font-bold leading-snug line-clamp-2 transition-colors group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}
        >
          {video.title}
        </h4>
        {video.excerpt && (
          <p
            className="text-sm mt-2 line-clamp-2 leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {video.excerpt}
          </p>
        )}
        <div
          className="flex items-center gap-2 mt-3 text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
            {video.author_name}
          </span>
          <span>&middot;</span>
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {timeAgo(video.published_at)}
          </span>
          <span>&middot;</span>
          <span className="flex items-center gap-1">
            <ExternalLink size={10} />
            Watch video
          </span>
        </div>
      </div>
    </Link>
  )
}
