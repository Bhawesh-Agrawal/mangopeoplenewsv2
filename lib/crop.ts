import type { CSSProperties } from "react"

export interface CoverCrop {
  x: number
  y: number
  zoom: number
}

const DEFAULT_CROP: CoverCrop = { x: 0, y: 0, zoom: 1 }

export function applyCropStyle(crop: CoverCrop | null | undefined): {
  container: CSSProperties
  img: CSSProperties
} {
  const c = crop ?? DEFAULT_CROP
  return {
    container: { overflow: "hidden", position: "relative" },
    img: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: `${c.x}% ${c.y}%`,
      transform: `scale(${Math.max(1, c.zoom)})`,
      transformOrigin: `${c.x}% ${c.y}%`,
      transition: "transform 0.2s ease",
    },
  }
}
