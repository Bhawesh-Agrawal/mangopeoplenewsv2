"use client"

import { useState, useEffect, useRef } from "react"
import { ExternalLink, Play } from "lucide-react"
import {
  extractYouTubeId,
  extractVimeoId,
  extractDailymotionId,
  extractTiktokId,
  extractRumbleId,
  extractTwitchInfo,
  getYouTubeEmbedUrl,
  getVimeoEmbedUrl,
  getDailymotionEmbedUrl,
  getTiktokEmbedUrl,
  getRumbleEmbedUrl,
  getTwitchEmbedUrl,
  detectVideoProvider,
  isIframeProvider,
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

function TikTokEmbed({ url, title }: { url: string; title: string }) {
  const videoId = extractTiktokId(url)
  if (!videoId) return <GenericEmbed url={url} title={title} />

  return (
    <div>
      <EmbeddedIframe src={getTiktokEmbedUrl(videoId)} title={title} />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        Watch on TikTok
      </a>
    </div>
  )
}

function RumbleEmbed({ url, title }: { url: string; title: string }) {
  const videoId = extractRumbleId(url)
  if (!videoId) return <GenericEmbed url={url} title={title} />

  return (
    <div>
      <EmbeddedIframe src={getRumbleEmbedUrl(videoId)} title={title} />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        Watch on Rumble
      </a>
    </div>
  )
}

function TwitchEmbed({ url, title }: { url: string; title: string }) {
  const info = extractTwitchInfo(url)
  if (!info) return <GenericEmbed url={url} title={title} />

  return (
    <div>
      <EmbeddedIframe src={getTwitchEmbedUrl(info.type, info.id)} title={title} />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        Watch on Twitch
      </a>
    </div>
  )
}

let igScriptLoaded = false

function InstagramEmbed({ url, title }: { url: string; title: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return
    const container = containerRef.current

    const blockquote = document.createElement("blockquote")
    blockquote.className = "instagram-media"
    blockquote.setAttribute("data-instgrm-permalink", url)
    blockquote.setAttribute("data-instgrm-version", "14")
    blockquote.style.cssText = "max-width:100%; min-width:325px; width:100%;"

    const caption = document.createElement("p")
    caption.textContent = "Loading Instagram post..."
    blockquote.appendChild(caption)

    container.innerHTML = ""
    container.appendChild(blockquote)

    const processEmbeds = (retries = 10, delay = 200) => {
      const attempt = (remaining: number) => {
        if (window.instgrm?.Embeds) {
          window.instgrm.Embeds.process()
        } else if (remaining > 0) {
          setTimeout(() => attempt(remaining - 1), delay)
        }
      }
      attempt(retries)
    }

    if (!igScriptLoaded) {
      const script = document.createElement("script")
      script.id = "instagram-embed-script"
      script.async = true
      script.src = "https://www.instagram.com/embed.js"
      script.onload = () => processEmbeds()
      document.body.appendChild(script)
      igScriptLoaded = true
    } else if (window.instgrm?.Embeds) {
      window.instgrm.Embeds.process()
    }

    const timeout = setTimeout(() => {
      if (container.querySelector("p") && !container.querySelector("iframe")) {
        setTimedOut(true)
      }
    }, 10000)

    return () => {
      clearTimeout(timeout)
      container.innerHTML = ""
    }
  }, [url])

  if (timedOut) {
    return (
      <div className="flex flex-col items-center justify-center py-8 rounded-xl text-center"
        style={{ background: "var(--bg-muted)", border: "1px solid var(--border)" }}>
        <p className="text-sm mb-3" style={{ color: "var(--text-muted)" }}>
          Instagram embed unavailable in this environment.
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{ background: "var(--accent)", color: "#fff" }}
        >
          <ExternalLink size={14} />
          View on Instagram
        </a>
      </div>
    )
  }

  return (
    <div>
      <div ref={containerRef} className="flex justify-center" />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        View on Instagram
      </a>
    </div>
  )
}

function FacebookEmbed({ url, title }: { url: string; title: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const container = containerRef.current

    const div = document.createElement("div")
    div.className = "fb-video"
    div.setAttribute("data-href", url)
    div.setAttribute("data-allowfullscreen", "true")
    div.setAttribute("data-width", "500")

    container.innerHTML = ""
    container.appendChild(div)

    if (!document.getElementById("facebook-sdk-script")) {
      const fbRoot = document.createElement("div")
      fbRoot.id = "fb-root"
      document.body.appendChild(fbRoot)

      const script = document.createElement("script")
      script.id = "facebook-sdk-script"
      script.async = true
      script.defer = true
      script.crossOrigin = "anonymous"
      script.src = "https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v19.0"
      document.body.appendChild(script)
    } else if (window.FB) {
      window.FB.XFBML.parse(container)
    }

    return () => {
      container.innerHTML = ""
    }
  }, [url])

  return (
    <div>
      <div ref={containerRef} className="flex justify-center" />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        Watch on Facebook
      </a>
    </div>
  )
}

function XTwitterEmbed({ url, title }: { url: string; title: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const container = containerRef.current

    const blockquote = document.createElement("blockquote")
    blockquote.className = "twitter-tweet"
    blockquote.setAttribute("data-dnt", "true")

    const link = document.createElement("a")
    link.href = url
    blockquote.appendChild(link)

    container.innerHTML = ""
    container.appendChild(blockquote)

    if (!document.getElementById("x-widgets-script")) {
      const script = document.createElement("script")
      script.id = "x-widgets-script"
      script.async = true
      script.src = "https://platform.x.com/widgets.js"
      script.charset = "utf-8"
      document.body.appendChild(script)
    } else if (window.twttr?.widgets) {
      window.twttr.widgets.load(container)
    }

    return () => {
      container.innerHTML = ""
    }
  }, [url])

  return (
    <div>
      <div ref={containerRef} className="flex justify-center" />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: "var(--accent)" }}
      >
        <ExternalLink size={14} />
        View on X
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

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } }
    FB?: { XFBML: { parse: (container?: HTMLElement) => void } }
    twttr?: { widgets: { load: (container?: HTMLElement) => void } }
  }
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
      {provider === "tiktok" && <TikTokEmbed url={videoUrl} title={title} />}
      {provider === "rumble" && <RumbleEmbed url={videoUrl} title={title} />}
      {provider === "twitch" && <TwitchEmbed url={videoUrl} title={title} />}
      {provider === "instagram" && <InstagramEmbed url={videoUrl} title={title} />}
      {provider === "facebook" && <FacebookEmbed url={videoUrl} title={title} />}
      {provider === "x" && <XTwitterEmbed url={videoUrl} title={title} />}
      {provider === "other" && <GenericEmbed url={videoUrl} title={title} />}
    </div>
  )
}
