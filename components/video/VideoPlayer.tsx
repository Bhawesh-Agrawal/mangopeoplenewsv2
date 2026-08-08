"use client"

import { useState } from "react"
import { ExternalLink, Play } from "lucide-react"
import {
  extractYouTubeId,
  extractVimeoId,
  extractDailymotionId,
  getYouTubeEmbedUrl,
  getVimeoEmbedUrl,
  getDailymotionEmbedUrl,
  detectVideoProvider,
} from "@/lib/videoUtils"

interface VideoPlayerProps {
  videoUrl: string
  videoType: "uploaded" | "embedded"
  videoProvider?: string
  thumbnailUrl?: string
  title?: string
  className?: string
}

function EmbeddedIframe({ src, title }: { src: string; title: string }) {
  return (
    <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
      <iframe
        src={src}
        title={title}
        className="absolute inset-0 w-full h-full rounded-xl"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        style={{ border: "none" }}
      />
    </div>
  )
}

function UploadedVideo({
  url,
  thumbnail,
  title,
}: {
  url: string
  thumbnail?: string
  title: string
}) {
  const [started, setStarted] = useState(false)

  if (!started) {
    return (
      <button
        onClick={() => setStarted(true)}
        className="relative w-full rounded-xl overflow-hidden group cursor-pointer"
        style={{ paddingBottom: "56.25%", background: "var(--bg-muted)" }}
        aria-label={`Play ${title}`}
      >
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, var(--bg-subtle), var(--bg-muted))" }}>
            <Play size={48} style={{ color: "var(--text-muted)" }} />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center transition-all duration-200 group-hover:scale-110"
            style={{ background: "var(--accent)", color: "#fff", boxShadow: "0 4px 24px rgba(200,130,10,0.4)" }}>
            <Play size={32} fill="currentColor" className="ml-1" />
          </div>
        </div>
      </button>
    )
  }

  return (
    <div className="relative w-full rounded-xl overflow-hidden" style={{ paddingBottom: "56.25%" }}>
      <video
        src={url}
        poster={thumbnail}
        controls
        autoPlay
        className="absolute inset-0 w-full h-full"
        style={{ background: "#000" }}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  )
}

function YouTubeEmbed({ url, title }: { url: string; title: string }) {
  const videoId = extractYouTubeId(url)
  if (!videoId) return <GenericEmbed url={url} title={title} />

  return (
    <div>
      <EmbeddedIframe src={getYouTubeEmbedUrl(videoId)} title={title} />
      <a
        href={`https://www.youtube.com/watch?v=${videoId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        Watch on YouTube
      </a>
    </div>
  )
}

function VimeoEmbed({ url, title }: { url: string; title: string }) {
  const videoId = extractVimeoId(url)
  if (!videoId) return <GenericEmbed url={url} title={title} />

  return (
    <div>
      <EmbeddedIframe src={getVimeoEmbedUrl(videoId)} title={title} />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        Watch on Vimeo
      </a>
    </div>
  )
}

function DailymotionEmbed({ url, title }: { url: string; title: string }) {
  const videoId = extractDailymotionId(url)
  if (!videoId) return <GenericEmbed url={url} title={title} />

  return (
    <div>
      <EmbeddedIframe src={getDailymotionEmbedUrl(videoId)} title={title} />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        Watch on Dailymotion
      </a>
    </div>
  )
}

function GenericEmbed({ url, title }: { url: string; title: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 rounded-xl text-center"
      style={{ background: "var(--bg-muted)", border: "1px solid var(--border)" }}>
      <Play size={48} style={{ color: "var(--text-muted)" }} className="mb-4" />
      <p className="text-sm font-medium mb-2" style={{ color: "var(--text-primary)" }}>
        External Video
      </p>
      <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
        This video is hosted on an external platform.
      </p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        style={{ background: "var(--accent)", color: "#fff" }}
      >
        <ExternalLink size={14} />
        Watch Video
      </a>
    </div>
  )
}

export default function VideoPlayer({
  videoUrl,
  videoType,
  videoProvider,
  thumbnailUrl,
  title = "Video",
  className = "",
}: VideoPlayerProps) {
  if (videoType === "uploaded") {
    return (
      <div className={`w-full ${className}`}>
        <UploadedVideo url={videoUrl} thumbnail={thumbnailUrl} title={title} />
      </div>
    )
  }

  const provider = videoProvider || detectVideoProvider(videoUrl)

  return (
    <div className={`w-full ${className}`}>
      {provider === "youtube" && <YouTubeEmbed url={videoUrl} title={title} />}
      {provider === "vimeo" && <VimeoEmbed url={videoUrl} title={title} />}
      {provider === "dailymotion" && <DailymotionEmbed url={videoUrl} title={title} />}
      {!["youtube", "vimeo", "dailymotion"].includes(provider) && (
        <GenericEmbed url={videoUrl} title={title} />
      )}
    </div>
  )
}
