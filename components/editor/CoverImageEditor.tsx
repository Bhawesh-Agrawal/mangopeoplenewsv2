"use client"

import { useRef, useState, useCallback } from "react"
import Image from "next/image"
import {
  ZoomIn, ZoomOut, RotateCcw, Crop,
  ChevronDown, ChevronUp, Target,
} from "lucide-react"
import type { CoverCrop } from "@/lib/types"
import { cloudinaryCropUrl } from "@/lib/utils"

export const DEFAULT_CROP: CoverCrop = { x: 50, y: 50, zoom: 1 }

export type { CoverCrop }

const PRESETS = [
  { label: "↖", x: 10, y: 10 },
  { label: "↑", x: 50, y: 10 },
  { label: "↗", x: 90, y: 10 },
  { label: "←", x: 10, y: 50 },
  { label: "⊕", x: 50, y: 50 },
  { label: "→", x: 90, y: 50 },
  { label: "↙", x: 10, y: 90 },
  { label: "↓", x: 50, y: 90 },
  { label: "↘", x: 90, y: 90 },
] as const

const SAFE_MIN = 10
const SAFE_MAX = 90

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

  const clampVal = (v: number, min = SAFE_MIN, max = SAFE_MAX) =>
    Math.max(min, Math.min(max, v))

  const update = useCallback((partial: Partial<CoverCrop>) => {
    onChange({ ...safeCrop, ...partial })
  }, [safeCrop, onChange])

  const startDrag = (clientX: number, clientY: number) => {
    dragging.current = true
    dragStart.current = { mouseX: clientX, mouseY: clientY, cropX: safeCrop.x, cropY: safeCrop.y }
  }

  const moveDrag = useCallback((clientX: number, clientY: number) => {
    if (!dragging.current || !padRef.current) return
    const rect  = padRef.current.getBoundingClientRect()
    const dx    = (clientX - dragStart.current.mouseX) / rect.width  * 100
    const dy    = (clientY - dragStart.current.mouseY) / rect.height * 100
    const newX  = clampVal(dragStart.current.cropX - dx / safeCrop.zoom)
    const newY  = clampVal(dragStart.current.cropY - dy / safeCrop.zoom)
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
    update({ zoom: Math.max(1, Math.min(4, +(safeCrop.zoom + delta).toFixed(2))) })
  }

  const reset = () => onChange({ x: 50, y: 50, zoom: 1 })

  const zoomIn  = () => update({ zoom: Math.min(4, +(safeCrop.zoom + 0.15).toFixed(2)) })
  const zoomOut = () => update({ zoom: Math.max(1, +(safeCrop.zoom - 0.15).toFixed(2)) })

  const cropImgStyle: React.CSSProperties = {
    width:           "100%",
    height:          "100%",
    objectFit:       "cover",
    objectPosition:  `${safeCrop.x}% ${safeCrop.y}%`,
    transform:       `scale(${safeCrop.zoom})`,
    transformOrigin: "center center",
    cursor:          "grab",
    userSelect:      "none",
    WebkitUserSelect:"none",
  }

  const cropRectPct = 100 / safeCrop.zoom
  const rectLeft = `calc(${safeCrop.x}% - ${cropRectPct / 2}%)`
  const rectTop  = `calc(${safeCrop.y}% - ${cropRectPct / 2}%)`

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
            <Image
              src={imageUrl}
              alt="Crop preview"
              draggable={false}
              style={cropImgStyle}
              width={640} height={360} unoptimized sizes="100vw"
            />

            <div
              className="absolute inset-0 pointer-events-none"
              aria-hidden="true"
            >
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(to right,
                    rgba(0,0,0,0.45) 0%,
                    rgba(0,0,0,0.45) ${rectLeft},
                    transparent ${rectLeft},
                    transparent calc(${rectLeft} + ${cropRectPct}%),
                    rgba(0,0,0,0.45) calc(${rectLeft} + ${cropRectPct}%),
                    rgba(0,0,0,0.45) 100%)`,
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(to bottom,
                    rgba(0,0,0,0.45) 0%,
                    rgba(0,0,0,0.45) ${rectTop},
                    transparent ${rectTop},
                    transparent calc(${rectTop} + ${cropRectPct}%),
                    rgba(0,0,0,0.45) calc(${rectTop} + ${cropRectPct}%),
                    rgba(0,0,0,0.45) 100%)`,
                }}
              />

              <svg
                width="100%" height="100%"
                style={{ position: "absolute", inset: 0 }}
              >
                <rect
                  x={rectLeft}
                  y={rectTop}
                  width={`${cropRectPct}%`}
                  height={`${cropRectPct}%`}
                  fill="none"
                  stroke="rgba(255,255,255,0.7)"
                  strokeWidth="1.5"
                  rx="4"
                />
                <line
                  x1={`calc(${rectLeft} + ${cropRectPct / 3}%)`}
                  y1={rectTop}
                  x2={`calc(${rectLeft} + ${cropRectPct / 3}%)`}
                  y2={`calc(${rectTop} + ${cropRectPct}%)`}
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="0.5"
                  strokeDasharray="4 4"
                />
                <line
                  x1={`calc(${rectLeft} + ${cropRectPct * 2 / 3}%)`}
                  y1={rectTop}
                  x2={`calc(${rectLeft} + ${cropRectPct * 2 / 3}%)`}
                  y2={`calc(${rectTop} + ${cropRectPct}%)`}
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="0.5"
                  strokeDasharray="4 4"
                />
                <line
                  x1={rectLeft}
                  y1={`calc(${rectTop} + ${cropRectPct / 3}%)`}
                  x2={`calc(${rectLeft} + ${cropRectPct}%)`}
                  y2={`calc(${rectTop} + ${cropRectPct / 3}%)`}
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="0.5"
                  strokeDasharray="4 4"
                />
                <line
                  x1={rectLeft}
                  y1={`calc(${rectTop} + ${cropRectPct * 2 / 3}%)`}
                  x2={`calc(${rectLeft} + ${cropRectPct}%)`}
                  y2={`calc(${rectTop} + ${cropRectPct * 2 / 3}%)`}
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="0.5"
                  strokeDasharray="4 4"
                />
              </svg>

              {[
                `top-[calc(${rectTop}-2px)] left-[calc(${rectLeft}-2px)] border-t-2 border-l-2 rounded-tl-md`,
                `top-[calc(${rectTop}-2px)] right-[calc(100%-(${rectLeft}+${cropRectPct}%)-2px)] border-t-2 border-r-2 rounded-tr-md`,
                `bottom-[calc(100%-(${rectTop}+${cropRectPct}%)-2px)] left-[calc(${rectLeft}-2px)] border-b-2 border-l-2 rounded-bl-md`,
                `bottom-[calc(100%-(${rectTop}+${cropRectPct}%)-2px)] right-[calc(100%-(${rectLeft}+${cropRectPct}%)-2px)] border-b-2 border-r-2 rounded-br-md`,
              ].map((cls, i) => (
                <div
                  key={i}
                  className={`absolute w-4 h-4 ${cls}`}
                  style={{ borderColor: "rgba(255,255,255,0.9)" }}
                />
              ))}

              <div
                className="absolute"
                style={{
                  left: `${safeCrop.x}%`,
                  top:  `${safeCrop.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <Target size={16} style={{ color: "var(--accent)", filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.5))" }} />
              </div>
            </div>

            <div
              className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1
                         px-2 py-0.5 rounded-full pointer-events-none"
              style={{ background: "rgba(0,0,0,0.55)" }}
            >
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
              <Image
                src={cloudinaryCropUrl(imageUrl, safeCrop, 1280, 720)}
                alt="Output preview"
                draggable={false}
                width={640} height={360} unoptimized sizes="100vw"
                style={{
                  width:           "100%",
                  height:          "100%",
                  objectFit:       "cover",
                  transform:       `scale(${safeCrop.zoom})`,
                  transformOrigin: "center center",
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
