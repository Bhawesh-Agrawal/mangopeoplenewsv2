"use client"

import { useRef, useState, useCallback } from "react"
import {
  ZoomIn, ZoomOut, Move, RotateCcw, Crop,
  ChevronDown, ChevronUp,
} from "lucide-react"
import type { CoverCrop } from "@/lib/types"

export const DEFAULT_CROP: CoverCrop = { x: 50, y: 50, zoom: 1 }

export type { CoverCrop }

export function applyCropStyle(crop: CoverCrop | null | undefined): {
  container: React.CSSProperties
  img: React.CSSProperties
} {
  const c = crop ?? DEFAULT_CROP
  return {
    container: { overflow: "hidden", position: "relative" },
    img: {
      width:           "100%",
      height:          "100%",
      objectFit:       "cover",
      objectPosition: `${c.x}% ${c.y}%`,
      transform:      `scale(${Math.max(1, c.zoom)})`,
      transformOrigin: `${c.x}% ${c.y}%`,
      transition:     "transform 0.2s ease",
    },
  }
}

export function cloudinaryCropUrl(
  url:  string,
  crop: CoverCrop | null | undefined,
  outW: number,
  outH: number,
): string {
  if (!url || !url.includes("res.cloudinary.com")) return url
  const c    = crop ?? DEFAULT_CROP
  const zoom = Math.max(1, c.zoom)
  const transform = `w_${Math.round(outW * zoom)},h_${Math.round(outH * zoom)},c_fill,f_auto,q_auto`
  return url.replace("/image/upload/", `/image/upload/${transform}/`)
}

const PRESETS = [
  { label: "↖", x:  0, y:  0 },
  { label: "↑", x: 50, y:  0 },
  { label: "↗", x:100, y:  0 },
  { label: "←", x:  0, y: 50 },
  { label: "⊕", x: 50, y: 50 },
  { label: "→", x:100, y: 50 },
  { label: "↙", x:  0, y:100 },
  { label: "↓", x: 50, y:100 },
  { label: "↘", x:100, y:100 },
] as const

interface Props {
  imageUrl: string
  crop:     CoverCrop
  onChange: (crop: CoverCrop) => void
}

export default function CoverImageEditor({ imageUrl, crop, onChange }: Props) {
  const [open, setOpen] = useState(true)

  const padRef    = useRef<HTMLDivElement>(null)
  const dragging  = useRef(false)
  const dragStart = useRef({ mouseX: 0, mouseY: 0, cropX: 0, cropY: 0 })

  const safeCrop = { ...DEFAULT_CROP, ...(crop ?? {}) }

  const update = useCallback((partial: Partial<CoverCrop>) => {
    onChange({ ...safeCrop, ...partial })
  }, [safeCrop, onChange])

  const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v))

  const startDrag = (clientX: number, clientY: number) => {
    dragging.current = true
    dragStart.current = { mouseX: clientX, mouseY: clientY, cropX: safeCrop.x, cropY: safeCrop.y }
  }

  const moveDrag = useCallback((clientX: number, clientY: number) => {
    if (!dragging.current || !padRef.current) return
    const rect  = padRef.current.getBoundingClientRect()
    const dx    = (clientX - dragStart.current.mouseX) / rect.width  * 100
    const dy    = (clientY - dragStart.current.mouseY) / rect.height * 100
    const newX  = clamp(dragStart.current.cropX - dx / safeCrop.zoom)
    const newY  = clamp(dragStart.current.cropY - dy / safeCrop.zoom)
    onChange({ ...safeCrop, x: Math.round(newX), y: Math.round(newY) })
  }, [safeCrop, onChange])

  const endDrag = () => { dragging.current = false }

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    startDrag(e.clientX, e.clientY)
  }
  const onMouseMove = (e: React.MouseEvent) => moveDrag(e.clientX, e.clientY)
  const onMouseUp   = () => endDrag()

  const onTouchStart = (e: React.TouchEvent) => startDrag(e.touches[0].clientX, e.touches[0].clientY)
  const onTouchMove  = (e: React.TouchEvent) => moveDrag(e.touches[0].clientX, e.touches[0].clientY)
  const onTouchEnd   = () => endDrag()

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.1 : 0.1
    update({ zoom: clamp(+(safeCrop.zoom + delta).toFixed(2), 1, 4) })
  }

  const reset = () => onChange({ x: 50, y: 50, zoom: 1 })

  const zoomIn  = () => update({ zoom: clamp(+(safeCrop.zoom + 0.15).toFixed(2), 1, 4) })
  const zoomOut = () => update({ zoom: clamp(+(safeCrop.zoom - 0.15).toFixed(2), 1, 4) })

  const previewImgStyle: React.CSSProperties = {
    width:           "100%",
    height:          "100%",
    objectFit:       "cover",
    objectPosition:  `${safeCrop.x}% ${safeCrop.y}%`,
    transform:       `scale(${safeCrop.zoom})`,
    transformOrigin: `${safeCrop.x}% ${safeCrop.y}%`,
    cursor:          "grab",
    userSelect:      "none",
    WebkitUserSelect:"none",
    transition:      dragging.current ? "none" : "object-position 0.1s",
  }

  return (
    <div className="mt-3 space-y-3">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-1.5">
          <Crop size={11} style={{ color: "var(--accent)" }} />
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Crop & Zoom
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style={{ background: "var(--bg)", color: "var(--text-muted)", border: "1px solid var(--border)" }}
          >
            {safeCrop.x}% {safeCrop.y}% ×{safeCrop.zoom.toFixed(1)}
          </span>
          {open
            ? <ChevronUp size={12} style={{ color: "var(--text-muted)" }} />
            : <ChevronDown size={12} style={{ color: "var(--text-muted)" }} />
          }
        </div>
      </button>

      {open && (
        <>
          <div
            className="relative rounded-xl overflow-hidden select-none"
            style={{
              aspectRatio: "16 / 9",
              border:      "2px solid var(--accent)",
              cursor:      "grab",
              touchAction: "none",
            }}
            ref={padRef}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseUp}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onWheel={onWheel}
          >
            <img
              src={imageUrl}
              alt="Crop preview"
              draggable={false}
              style={previewImgStyle}
            />

            <div
              className="absolute inset-0 pointer-events-none"
              aria-hidden="true"
            >
              <svg
                width="100%" height="100%"
                style={{ position: "absolute", inset: 0, opacity: 0.25 }}
              >
                <line x1="33.33%" y1="0" x2="33.33%" y2="100%"
                  stroke="white" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="66.66%" y1="0" x2="66.66%" y2="100%"
                  stroke="white" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="0" y1="33.33%" x2="100%" y2="33.33%"
                  stroke="white" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="0" y1="66.66%" y2="100%"
                  stroke="white" strokeWidth="1" strokeDasharray="4 4" />
              </svg>
              {[
                "top-1 left-1 border-t-2 border-l-2 rounded-tl-md",
                "top-1 right-1 border-t-2 border-r-2 rounded-tr-md",
                "bottom-1 left-1 border-b-2 border-l-2 rounded-bl-md",
                "bottom-1 right-1 border-b-2 border-r-2 rounded-br-md",
              ].map(cls => (
                <div
                  key={cls}
                  className={`absolute w-4 h-4 ${cls}`}
                  style={{ borderColor: "rgba(255,255,255,0.8)" }}
                />
              ))}
            </div>

            <div
              className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1
                         px-2 py-0.5 rounded-full pointer-events-none"
              style={{ background: "rgba(0,0,0,0.55)" }}
            >
              <Move size={9} style={{ color: "#fff" }} />
              <span className="text-[9px] font-medium" style={{ color: "#fff" }}>
                Drag · Scroll to zoom
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button" onClick={zoomOut}
              disabled={safeCrop.zoom <= 1}
              className="p-1.5 rounded-lg disabled:opacity-30 transition-opacity"
              style={{ background: "var(--bg-subtle)", color: "var(--text-secondary)" }}
            >
              <ZoomOut size={13} />
            </button>

            <div className="flex-1 relative">
              <input
                type="range"
                min={1} max={4} step={0.01}
                value={safeCrop.zoom}
                onChange={e => update({ zoom: parseFloat(e.target.value) })}
                className="w-full h-1.5 rounded-full appearance-none outline-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${((safeCrop.zoom - 1) / 3) * 100}%, var(--border) ${((safeCrop.zoom - 1) / 3) * 100}%, var(--border) 100%)`,
                }}
              />
            </div>

            <button
              type="button" onClick={zoomIn}
              disabled={safeCrop.zoom >= 4}
              className="p-1.5 rounded-lg disabled:opacity-30 transition-opacity"
              style={{ background: "var(--bg-subtle)", color: "var(--text-secondary)" }}
            >
              <ZoomIn size={13} />
            </button>

            <span
              className="text-[11px] font-mono w-8 text-right flex-shrink-0"
              style={{ color: "var(--text-muted)" }}
            >
              {safeCrop.zoom.toFixed(1)}×
            </span>
          </div>

          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-wider mb-1.5"
              style={{ color: "var(--text-muted)" }}
            >
              Quick position
            </p>
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: "repeat(9, 1fr)" }}
            >
              {PRESETS.map(p => {
                const active = safeCrop.x === p.x && safeCrop.y === p.y
                return (
                  <button
                    key={`${p.x}-${p.y}`}
                    type="button"
                    onClick={() => update({ x: p.x, y: p.y })}
                    className="py-1 rounded-lg text-xs font-bold transition-all"
                    style={{
                      background: active ? "var(--accent)" : "var(--bg)",
                      color:      active ? "#fff" : "var(--text-muted)",
                      border:     `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
                    }}
                    title={`Set position to ${p.x}% ${p.y}%`}
                  >
                    {p.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button" onClick={reset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs
                         font-medium transition-opacity hover:opacity-70"
              style={{ border: "1px solid var(--border)", color: "var(--text-muted)" }}
            >
              <RotateCcw size={11} /> Reset
            </button>
            <div
              className="flex items-center gap-1 ml-auto text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              <span style={{ color: "#16a34a" }}>✓</span>
              All thumbnails will use this crop
            </div>
          </div>

          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-wider mb-1.5"
              style={{ color: "var(--text-muted)" }}
            >
              Output preview · 16:9
            </p>
            <div
              className="rounded-xl overflow-hidden"
              style={{ aspectRatio: "16 / 9", border: "1px solid var(--border)" }}
            >
              <img
                src={imageUrl}
                alt="Output preview"
                draggable={false}
                style={{
                  width:           "100%",
                  height:          "100%",
                  objectFit:       "cover",
                  objectPosition:  `${safeCrop.x}% ${safeCrop.y}%`,
                  transform:       `scale(${safeCrop.zoom})`,
                  transformOrigin: `${safeCrop.x}% ${safeCrop.y}%`,
                  pointerEvents:   "none",
                }}
              />
            </div>
            <p
              className="text-[10px] mt-1 leading-relaxed"
              style={{ color: "var(--text-muted)", opacity: 0.7 }}
            >
              This is exactly how the cover will appear in article cards,
              the hero, and the article page.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
