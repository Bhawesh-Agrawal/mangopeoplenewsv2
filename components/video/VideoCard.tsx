"use client"

import Link from "next/link"
import { Play, Clock } from "lucide-react"
import type { VideoArticle } from "@/lib/types"
import { timeAgo, formatCount } from "@/lib/utils"
import { formatDuration, getVideoThumbnail } from "@/lib/videoUtils"

interface VideoCardProps {
  video: VideoArticle
  size?: "small" | "normal" | "large"
  className?: string
}

export default function VideoCard({ video, size = "normal", className = "" }: VideoCardProps) {
  const thumbnail =
    video.cover_image ||
    getVideoThumbnail(video.video_url, video.video_provider) ||
    undefined

  return (
    <Link
      href={`/video/${video.slug}`}
      className={`group block ${className}`}
    >
      <div className="relative rounded-xl overflow-hidden" style={{ aspectRatio: "16 / 9", background: "var(--bg-muted)" }}>
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, var(--bg-subtle), var(--bg-muted))" }}>
            <Play size={size === "large" ? 48 : 32} style={{ color: "var(--text-muted)" }} />
          </div>
        )}

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-100 group-hover:opacity-100 transition-opacity">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
            style={{ background: "rgba(200,130,10,0.9)", color: "#fff", boxShadow: "0 4px 16px rgba(0,0,0,0.3)" }}>
            <Play size={24} fill="currentColor" className="ml-0.5" />
          </div>
        </div>

        {/* Duration badge */}
        {video.video_duration != null && video.video_duration > 0 && (
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[11px] font-bold"
            style={{ background: "rgba(0,0,0,0.75)", color: "#fff" }}>
            {formatDuration(video.video_duration)}
          </div>
        )}

        {/* Category badge */}
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide"
          style={{ background: video.category_color || "var(--accent)", color: "#fff" }}>
          {video.category_name}
        </div>
      </div>

      <div className="mt-3">
        <h3
          className={`font-semibold leading-tight tracking-tight transition-colors duration-150 group-hover:text-[var(--accent)] line-clamp-2 ${
            size === "large" ? "text-heading-lg" : size === "small" ? "text-sm" : "text-base"
          }`}
          style={{ color: "var(--text-primary)" }}
        >
          {video.title}
        </h3>

        {(size === "normal" || size === "large") && video.excerpt && (
          <p className="text-sm leading-relaxed mt-1.5 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
            {video.excerpt}
          </p>
        )}

        <div className="flex items-center gap-2 mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
          <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
            {video.author_name}
          </span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {timeAgo(video.published_at)}
          </span>
          {video.view_count != null && (
            <>
              <span>·</span>
              <span>{formatCount(video.view_count)} views</span>
            </>
          )}
        </div>
      </div>
    </Link>
  )
}
