export type VideoProvider = "youtube" | "vimeo" | "dailymotion" | "instagram" | "facebook" | "tiktok" | "twitch" | "rumble" | "x" | "other"

export function detectVideoProvider(url: string): VideoProvider {
  const u = url.toLowerCase()
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube"
  if (u.includes("vimeo.com")) return "vimeo"
  if (u.includes("dailymotion.com") || u.includes("dai.ly")) return "dailymotion"
  if (u.includes("instagram.com")) return "instagram"
  if (u.includes("facebook.com") || u.includes("fb.watch")) return "facebook"
  if (u.includes("tiktok.com")) return "tiktok"
  if (u.includes("twitch.tv") || u.includes("clips.twitch.tv")) return "twitch"
  if (u.includes("rumble.com")) return "rumble"
  if (u.includes("x.com") || u.includes("twitter.com")) return "x"
  return "other"
}

export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ]
  for (const p of patterns) {
    const m = url.match(p)
    if (m) return m[1]
  }
  return null
}

export function extractVimeoId(url: string): string | null {
  const m = url.match(/vimeo\.com\/(\d+)/)
  return m ? m[1] : null
}

export function extractDailymotionId(url: string): string | null {
  const m = url.match(/dailymotion\.com\/video\/([a-zA-Z0-9]+)/)
  return m ? m[1] : null
}

export function extractTiktokId(url: string): string | null {
  const m = url.match(/\/video\/(\d+)/)
  return m ? m[1] : null
}

export function extractInstagramShortcode(url: string): string | null {
  const m = url.match(/\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/)
  return m ? m[1] : null
}

export function extractFacebookVideoUrl(url: string): string | null {
  if (url.includes("facebook.com") || url.includes("fb.watch")) {
    return url
  }
  return null
}

export type TwitchEmbedType = "channel" | "video" | "clip"

export function extractTwitchInfo(url: string): { type: TwitchEmbedType; id: string } | null {
  const clipMatch = url.match(/clips\.twitch\.tv\/([A-Za-z0-9_-]+)/)
  if (clipMatch) return { type: "clip", id: clipMatch[1] }

  const clipPathMatch = url.match(/twitch\.tv\/[^/]+\/clip\/([A-Za-z0-9_-]+)/)
  if (clipPathMatch) return { type: "clip", id: clipPathMatch[1] }

  const videoMatch = url.match(/twitch\.tv\/videos\/(\d+)/)
  if (videoMatch) return { type: "video", id: videoMatch[1] }

  const channelMatch = url.match(/twitch\.tv\/([A-Za-z0-9_]+)(?:\/|$)/)
  if (channelMatch) return { type: "channel", id: channelMatch[1] }

  return null
}

export function extractRumbleId(url: string): string | null {
  const embedMatch = url.match(/rumble\.com\/embed\/(v[a-z0-9]+)/)
  if (embedMatch) return embedMatch[1]

  const pageMatch = url.match(/rumble\.com\/(v[a-z0-9]+)-/)
  if (pageMatch) return pageMatch[1]

  return null
}

export function extractXPostId(url: string): string | null {
  const m = url.match(/\/status\/(\d+)/)
  return m ? m[1] : null
}

export function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
}

export function getVimeoThumbnail(videoId: string): string {
  return `https://vumbnail.com/${videoId}.jpg`
}

export function getVideoThumbnail(url: string, provider?: string): string | null {
  const p = provider || detectVideoProvider(url)
  switch (p) {
    case "youtube": {
      const id = extractYouTubeId(url)
      return id ? getYouTubeThumbnail(id) : null
    }
    case "vimeo": {
      const id = extractVimeoId(url)
      return id ? getVimeoThumbnail(id) : null
    }
    default:
      return null
  }
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}?rel=0`
}

export function getVimeoEmbedUrl(videoId: string): string {
  return `https://player.vimeo.com/video/${videoId}?badge=0&autopause=0&player_id=0`
}

export function getDailymotionEmbedUrl(videoId: string): string {
  return `https://www.dailymotion.com/embed/video/${videoId}`
}

export function getTiktokEmbedUrl(videoId: string): string {
  return `https://www.tiktok.com/player/v1/${videoId}`
}

export function getRumbleEmbedUrl(videoId: string): string {
  return `https://rumble.com/embed/${videoId}/`
}

export function getTwitchEmbedUrl(type: TwitchEmbedType, id: string, parent?: string): string {
  const p = parent || (typeof window !== "undefined" ? window.location.hostname : "localhost")
  if (type === "clip") {
    return `https://clips.twitch.tv/embed?clip=${id}&parent=${p}`
  }
  return `https://player.twitch.tv/?${type}=${id}&parent=${p}&autoplay=false`
}

export function convertToEmbedUrl(url: string): string {
  const provider = detectVideoProvider(url)

  switch (provider) {
    case "youtube": {
      const id = extractYouTubeId(url)
      return id ? getYouTubeEmbedUrl(id) : url
    }
    case "vimeo": {
      const id = extractVimeoId(url)
      return id ? getVimeoEmbedUrl(id) : url
    }
    case "dailymotion": {
      const id = extractDailymotionId(url)
      return id ? getDailymotionEmbedUrl(id) : url
    }
    case "tiktok": {
      const id = extractTiktokId(url)
      return id ? getTiktokEmbedUrl(id) : url
    }
    case "rumble": {
      const id = extractRumbleId(url)
      return id ? getRumbleEmbedUrl(id) : url
    }
    case "twitch": {
      const info = extractTwitchInfo(url)
      return info ? getTwitchEmbedUrl(info.type, info.id) : url
    }
    case "instagram":
    case "facebook":
    case "x":
      return url
    default:
      return url
  }
}

export function isIframeProvider(provider: string): boolean {
  return ["youtube", "vimeo", "dailymotion", "tiktok", "rumble", "twitch"].includes(provider)
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  return `${m}:${String(s).padStart(2, "0")}`
}
