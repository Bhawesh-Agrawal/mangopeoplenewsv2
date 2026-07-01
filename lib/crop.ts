import type { CSSProperties } from "react"

export interface CoverCrop {
  x: number
  y: number
  zoom: number
}

const DEFAULT_CROP: CoverCrop = { x: 50, y: 50, zoom: 1 }

/**
 * Returns CSS styles for article cover image containers.
 *
 * NOTE: objectFit is "contain" — the full image is always visible.
 * The crop parameter is kept for backward compatibility (admin thumbnails
 * still receive it) but focal-point/zoom are no longer applied via CSS
 * since object-contain shows the entire image without needing positioning.
 */
export function applyCropStyle(crop: CoverCrop | null | undefined): {
  container: CSSProperties
  img: CSSProperties
} {
  return {
    container: { overflow: "hidden", position: "relative" },
    img: {
      width:    "100%",
      height:   "100%",
      objectFit: "contain",
    },
  }
}

