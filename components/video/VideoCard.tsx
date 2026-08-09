"use client"

import Link from "next/link"
import { Play, Clock } from "lucide-react"
import type { VideoArticle } from "@/lib/types"
import { timeAgo } from "@/lib/utils"
import { formatDuration, getVideoThumbnail } from "@/lib/videoUtils"

interface VideoCardProps {
  video: VideoArticle
  size?: "small" | "normal" | "large"
  variant?: "vertical" | "horizontal"
  className?: string
}

export default function VideoCard({
  video,
  size = "normal",
  variant = "vertical",
  className = "",
}: VideoCardProps) {
  const thumbnail =
    video.cover_image ||
    getVideoThumbnail(video.video_url, video.video_provider) ||
    undefined

  if (variant === "horizontal" || (size === "small" && variant !== "vertical")) {
    return (
      <Link
        href={`/video/${video.slug}`}
        className={`group flex gap-3 items-start ${className}`}
      >
        <div
          className="relative rounded-lg overflow-hidden shrink-0 w-24 sm:w-28"
          style={{ aspectRatio: "16 / 9", background: "var(--bg-muted)" }}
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
              <Play size={16} style={{ color: "var(--text-muted)" }} />
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
              style={{ background: "rgba(200,130,10,0.9)", color: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}
            >
              <Play size={12} fill="currentColor" className="ml-0.5" />
            </div>
          </div>

          {video.video_duration != null && video.video_duration > 0 && (
            <div
              className="absolute bottom-1 right-1 px-1 py-0.2 rounded text-[9px] font-bold"
              style={{ background: "rgba(0,0,0,0.8)", color: "#fff" }}
            >
              {formatDuration(video.video_duration)}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          {video.category_name && (
            <span
              className="text-[9px] font-bold uppercase tracking-wider block mb-0.5"
              style={{ color: video.category_color || "var(--accent)" }}
            >
              {video.category_name}
            </span>
          )}
          <h3
            className="text-xs font-semibold leading-snug tracking-tight line-clamp-2 transition-colors group-hover:text-[var(--accent)]"
            style={{ color: "var(--text-primary)" }}
          >
            {video.title}
          </h3>
          <div className="flex items-center gap-1.5 mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
            <span className="truncate">{video.author_name}</span>
            <span>·</span>
            <span className="flex items-center gap-0.5 shrink-0">
              <Clock size={9} />
              {timeAgo(video.published_at)}
            </span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/video/${video.slug}`} className={`group block ${className}`}>
      <div
        className="relative rounded-xl overflow-hidden"
        style={{ aspectRatio: "16 / 9", background: "var(--bg-muted)" }}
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
            <Play size={size === "large" ? 36 : 24} style={{ color: "var(--text-muted)" }} />
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${
              size === "large" ? "w-11 h-11" : "w-9 h-9"
            }`}
            style={{ background: "rgba(200,130,10,0.9)", color: "#fff", boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}
          >
            <Play size={size === "large" ? 20 : 16} fill="currentColor" className="ml-0.5" />
          </div>
        </div>

        {video.video_duration != null && video.video_duration > 0 && (
          <div
            className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold"
            style={{ background: "rgba(0,0,0,0.75)", color: "#fff" }}
          >
            {formatDuration(video.video_duration)}
          </div>
        )}

        {video.category_name && (
          <div
            className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide"
            style={{ background: video.category_color || "var(--accent)", color: "#fff" }}
          >
            {video.category_name}
          </div>
        )}
      </div>

      <div className="mt-2.5">
        <h3
          className={`font-semibold leading-snug tracking-tight transition-colors duration-150 group-hover:text-[var(--accent)] line-clamp-2 ${
            size === "large" ? "text-base md:text-lg" : "text-xs md:text-sm"
          }`}
          style={{ color: "var(--text-primary)" }}
        >
          {video.title}
        </h3>

        <div className="flex items-center gap-1.5 mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
          <span className="font-medium truncate" style={{ color: "var(--text-secondary)" }}>
            {video.author_name}
          </span>
          <span>·</span>
          <span className="flex items-center gap-1 shrink-0">
            <Clock size={10} />
            {timeAgo(video.published_at)}
          </span>
        </div>
      </div>
    </Link>
  )
}

