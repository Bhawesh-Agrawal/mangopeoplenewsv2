"use client"

import Link from "next/link"
import { Play, Clock, Film } from "lucide-react"
import type { VideoArticle } from "@/lib/types"
import { timeAgo } from "@/lib/utils"
import { getVideoThumbnail, formatDuration } from "@/lib/videoUtils"

interface LinkedVideoBannerProps {
  videos: VideoArticle[]
}

export default function LinkedVideoBanner({ videos }: LinkedVideoBannerProps) {
  if (!videos || videos.length === 0) return null

  const video = videos[0]
  const thumbnail =
    video.cover_image ||
    getVideoThumbnail(video.video_url, video.video_provider) ||
    undefined

  return (
    <div
      className="rounded-2xl p-4 mb-8 flex items-center gap-4"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
      }}
    >
      <Link
        href={`/video/${video.slug}`}
        className="group relative shrink-0 rounded-xl overflow-hidden"
        style={{ width: "120px", aspectRatio: "16/9", background: "var(--bg-muted)" }}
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
            <Film size={20} style={{ color: "var(--text-muted)" }} />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
            style={{
              background: "rgba(200,130,10,0.9)",
              color: "#fff",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            <Play size={14} fill="currentColor" className="ml-0.5" />
          </div>
        </div>
        {video.video_duration != null && video.video_duration > 0 && (
          <div
            className="absolute bottom-1 right-1 px-1 py-0.5 rounded text-[9px] font-bold"
            style={{ background: "rgba(0,0,0,0.8)", color: "#fff" }}
          >
            {formatDuration(video.video_duration)}
          </div>
        )}
      </Link>

      <div className="flex-1 min-w-0">
        <p
          className="text-[11px] font-semibold uppercase tracking-wider mb-1"
          style={{ color: "var(--accent)" }}
        >
          {videos.length === 1 ? "Prefer watching? Video version available" : `${videos.length} video versions available`}
        </p>
        <Link href={`/video/${video.slug}`} className="group/block">
          <h3
            className="text-sm font-semibold leading-snug line-clamp-1 transition-colors group-hover/block:text-[var(--accent)]"
            style={{ color: "var(--text-primary)" }}
          >
            {video.title}
          </h3>
        </Link>
        <div
          className="flex items-center gap-1.5 mt-1 text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          <span>{video.author_name}</span>
          {video.video_duration != null && video.video_duration > 0 && (
            <>
              <span>&middot;</span>
              <span className="flex items-center gap-0.5">
                <Clock size={9} />
                {formatDuration(video.video_duration)}
              </span>
            </>
          )}
        </div>
      </div>

      <Link
        href={`/video/${video.slug}`}
        className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg transition-opacity hover:opacity-80 hidden sm:flex items-center gap-1.5"
        style={{
          background: "var(--accent)",
          color: "#fff",
        }}
      >
        <Play size={12} fill="currentColor" />
        Watch
      </Link>
    </div>
  )
}
