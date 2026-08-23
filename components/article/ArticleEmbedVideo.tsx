"use client"

import React from "react"
import Link from "next/link"
import { Play, Clock, Film } from "lucide-react"
import { getVideoThumbnail, formatDuration } from "@/lib/videoUtils"
import { timeAgo } from "@/lib/utils"

interface VideoEmbedData {
  embedType: "video"
  contentId: string
  slug: string
  display: "inline" | "card" | "large"
  title: string
  thumbnail: string
  videoUrl: string
  videoType: string
  videoProvider: string
  duration: number
  category: string
  categoryColor: string
  author: string
  publishedAt: string
}

interface ArticleEmbedVideoProps {
  data: VideoEmbedData
}

export default function ArticleEmbedVideo({ data }: ArticleEmbedVideoProps) {
  const thumbnail = data.thumbnail || getVideoThumbnail(data.videoUrl, data.videoProvider) || undefined
  const videoLink = `/video/${data.slug}`

  if (data.display === "inline") {
    return (
      <Link
        href={videoLink}
        className="content-embed-inline"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          margin: "12px 0",
          textDecoration: "none",
        }}
      >
        <div
          style={{
            width: "100px",
            height: "60px",
            overflow: "hidden",
            flexShrink: 0,
            background: "var(--bg-muted)",
            position: "relative",
          }}
        >
          {thumbnail ? (
            <img src={thumbnail} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Play size={18} style={{ color: "var(--text-muted)" }} />
            </div>
          )}
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "rgba(200,130,10,0.9)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Play size={10} fill="#fff" color="#fff" style={{ marginLeft: "1px" }} />
            </div>
          </div>
          {data.duration > 0 && (
            <div style={{ position: "absolute", bottom: "2px", right: "2px", padding: "1px 4px", fontSize: "9px", fontWeight: 700, background: "rgba(0,0,0,0.8)", color: "#fff" }}>
              {formatDuration(data.duration)}
            </div>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {data.title}
          </div>
        </div>
      </Link>
    )
  }

  if (data.display === "card") {
    return (
      <Link
        href={videoLink}
        className="content-embed-card"
        style={{
          display: "block",
          maxWidth: "320px",
          margin: "16px auto",
          textDecoration: "none",
          borderRadius: "12px",
          overflow: "hidden",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-muted)",
          transition: "box-shadow 0.2s",
        }}
      >
        <div style={{ position: "relative", height: "160px", overflow: "hidden", background: "var(--bg-subtle)" }}>
          {thumbnail ? (
            <img src={thumbnail} alt={data.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Film size={24} style={{ color: "var(--text-muted)" }} />
            </div>
          )}
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "rgba(200,130,10,0.9)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}>
              <Play size={16} fill="#fff" color="#fff" style={{ marginLeft: "2px" }} />
            </div>
          </div>
          {data.duration > 0 && (
            <div style={{ position: "absolute", bottom: "6px", right: "6px", padding: "2px 6px", fontSize: "10px", fontWeight: 700, borderRadius: "4px", background: "rgba(0,0,0,0.75)", color: "#fff" }}>
              {formatDuration(data.duration)}
            </div>
          )}
          {data.category && (
            <div style={{ position: "absolute", top: "6px", left: "6px", padding: "2px 8px", fontSize: "9px", fontWeight: 700, borderRadius: "4px", textTransform: "uppercase", letterSpacing: "0.03em", background: data.categoryColor || "var(--accent)", color: "#fff" }}>
              {data.category}
            </div>
          )}
        </div>
        <div style={{ padding: "14px" }}>
          <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.35, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {data.title}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "6px", fontSize: "12px", color: "var(--text-muted)" }}>
            {data.author && <span className="truncate">{data.author}</span>}
            {data.publishedAt && (
              <span style={{ display: "flex", alignItems: "center", gap: "3px", flexShrink: 0 }}>
                <Clock size={9} />
                {timeAgo(data.publishedAt)}
              </span>
            )}
          </div>
        </div>
      </Link>
    )
  }

  // Large — full-width featured card
  return (
    <Link
      href={videoLink}
      className="content-embed-large"
      style={{
        display: "block",
        margin: "20px 0",
        textDecoration: "none",
      }}
    >
      <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--bg-muted)" }}>
        {thumbnail ? (
          <img src={thumbnail} alt={data.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Film size={36} style={{ color: "var(--text-muted)" }} />
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(200,130,10,0.9)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 20px rgba(0,0,0,0.3)" }}>
            <Play size={24} fill="#fff" color="#fff" style={{ marginLeft: "3px" }} />
          </div>
        </div>
        {data.duration > 0 && (
          <div style={{ position: "absolute", bottom: "10px", right: "10px", padding: "3px 8px", fontSize: "11px", fontWeight: 700, borderRadius: "4px", background: "rgba(0,0,0,0.75)", color: "#fff" }}>
            {formatDuration(data.duration)}
          </div>
        )}
        {data.category && (
          <div style={{ position: "absolute", top: "10px", left: "10px", padding: "3px 10px", fontSize: "11px", fontWeight: 700, borderRadius: "4px", background: data.categoryColor || "var(--accent)", color: "#fff" }}>
            {data.category}
          </div>
        )}
      </div>
      <div style={{ paddingTop: "10px" }}>
        <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.35 }}>
          {data.title}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px", fontSize: "13px", color: "var(--text-muted)" }}>
          {data.author && <span>{data.author}</span>}
          {data.publishedAt && (
            <span>
              {timeAgo(data.publishedAt)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
