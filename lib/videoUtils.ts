export type VideoProvider = "youtube" | "vimeo" | "dailymotion" | "instagram" | "facebook" | "tiktok" | "other"

export function detectVideoProvider(url: string): VideoProvider {
  const u = url.toLowerCase()
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube"
  if (u.includes("vimeo.com")) return "vimeo"
  if (u.includes("dailymotion.com") || u.includes("dai.ly")) return "dailymotion"
  if (u.includes("instagram.com")) return "instagram"
  if (u.includes("facebook.com") || u.includes("fb.watch")) return "facebook"
  if (u.includes("tiktok.com")) return "tiktok"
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
  return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`
}

export function getVimeoEmbedUrl(videoId: string): string {
  return `https://player.vimeo.com/video/${videoId}?badge=0&autopause=0&player_id=0`
}

export function getDailymotionEmbedUrl(videoId: string): string {
  return `https://www.dailymotion.com/embed/video/${videoId}`
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  return `${m}:${String(s).padStart(2, "0")}`
}
