export const formatCount = (n: number): string => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export const timeAgo = (dateStr: string): string => {
  const diff  = Date.now() - new Date(dateStr).getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(mins  / 60)
  const days  = Math.floor(hours / 24)
  if (mins  < 1)  return 'just now'
  if (mins  < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days  < 7)  return `${days}d ago`
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export const formatDate = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  })

export const hexToRgba = (hex: string, opacity: number): string => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${opacity})`
}

export const truncate = (str: string, words: number): string => {
  const arr = str.split(' ')
  if (arr.length <= words) return str
  return arr.slice(0, words).join(' ') + '\u2026'
}

import type { CoverCrop } from "./types"

const SRC_SET_BREAKPOINTS = [480, 768, 1200]

/**
 * Returns a Cloudinary URL with format/quality optimization only — no resize, no crop.
 * Use for inline article-body images where the original dimensions should be preserved.
 */
export function cloudinaryOptimizedUrl(
  url: string | null | undefined,
): string {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com')) return url
  return url.replace('/image/upload/', '/image/upload/f_auto,q_auto/')
}

/**
 * Returns a Cloudinary URL scaled down to fit within the given dimensions.
 * Uses c_limit: never upscales, never crops — preserves the full original image.
 * CSS object-fit/object-position handles visual framing in the browser.
 */
export function cloudinaryUrl(
  url: string | null | undefined,
  width: number,
  height: number,
): string {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com')) return url
  const transform = `w_${Math.round(width)},h_${Math.round(height)},c_limit,f_auto,q_auto`
  return url.replace('/image/upload/', `/image/upload/${transform}/`)
}

/**
 * Generates a srcSet string for responsive images.
 * Each breakpoint uses c_limit (width-only) — no cropping, natural aspect ratio.
 */
export function cloudinarySrcSet(
  url: string | null | undefined,
  width: number,
  _height: number,
): string {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com')) return ''
  return SRC_SET_BREAKPOINTS
    .map(w => {
      const t = `w_${w},c_limit,f_auto,q_auto`
      const u = url.replace('/image/upload/', `/image/upload/${t}/`)
      return `${u} ${w}w`
    })
    .join(', ')
}

/**
 * Returns a Cloudinary URL scaled to fit within the given dimensions.
 * crop data is used only by CSS (objectPosition + scale) — never sent to Cloudinary.
 * Both branches use c_limit so the original image is never cropped server-side.
 */
export function cloudinaryCropUrl(
  url: string | null | undefined,
  crop: CoverCrop | null | undefined,
  width: number,
  height: number,
): string {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com')) return url
  const transform = `w_${Math.round(width)},h_${Math.round(height)},c_limit,f_auto,q_auto`
  return url.replace('/image/upload/', `/image/upload/${transform}/`)
}

/**
 * Generates a srcSet string for responsive cover images.
 * crop data is CSS-only; all breakpoints use c_limit (no server-side crop).
 */
export function cloudinaryCropSrcSet(
  url: string | null | undefined,
  crop: CoverCrop | null | undefined,
  width: number,
  _height: number,
): string {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com')) return ''
  return SRC_SET_BREAKPOINTS
    .map(w => {
      const t = `w_${w},c_limit,f_auto,q_auto`
      const u = url.replace('/image/upload/', `/image/upload/${t}/`)
      return `${u} ${w}w`
    })
    .join(', ')
}
