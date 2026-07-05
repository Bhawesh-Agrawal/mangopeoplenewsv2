"use client"

import { useState, useEffect, useRef, useMemo, useCallback } from "react"
import Link from "next/link"
import { Zap, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import type { Article } from "@/lib/types"

export default function BreakingBar({ articles }: { articles: Article[] }) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const [manuallyPaused, setManuallyPaused] = useState(false)
  const [animating, setAnimating] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const currentRef = useRef(0)

  const breaking = articles.filter(a => a.is_breaking)
  const featured = articles.filter(a => a.is_featured && !a.is_breaking)
  const rest = articles.filter(a => !a.is_breaking && !a.is_featured)

  const items = useMemo(() =>
    [...breaking, ...featured, ...rest]
      .sort((a, b) => {
        const aWeight = a.is_breaking ? 2 : a.is_featured ? 1 : 0
        const bWeight = b.is_breaking ? 2 : b.is_featured ? 1 : 0
        if (aWeight !== bWeight) return bWeight - aWeight
        return new Date(b.published_at).getTime() - new Date(b.published_at).getTime()
      })
      .slice(0, 8),
    [breaking, featured, rest]
  )

  const goTo = useCallback((index: number) => {
    if (animating) return
    setAnimating(true)
    setTimeout(() => {
      setCurrent(index)
      currentRef.current = index
      setAnimating(false)
    }, 200)
  }, [animating])

  const prev = useCallback(() => goTo((currentRef.current - 1 + items.length) % items.length), [goTo, items.length])
  const next = useCallback(() => goTo((currentRef.current + 1) % items.length), [goTo, items.length])

  const isPaused = paused || manuallyPaused

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (isPaused || items.length <= 1) return
    intervalRef.current = setInterval(() => {
      goTo((currentRef.current + 1) % items.length)
    }, 3500)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isPaused, items.length, goTo])

  if (items.length === 0) return null

  const active = items[current]

  const labelText = breaking.length > 0
    ? "Breaking"
    : featured.length > 0
      ? "Featured"
      : "Latest"

  return (
    <div
      className="w-full"
      style={{
        background: "#0a0e14",
        borderBottom: "2px solid #E8A020",
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        // Only unpause if focus leaves the component entirely
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setPaused(false)
        }
      }}
    >
      <div className="page-container">
        <div className="flex md:hidden flex-col">
          <Link
            href={`/article/${active.slug}`}
            className="flex items-start gap-2.5 pt-2.5 pb-1.5 group"
            aria-label={`${labelText}: ${active.title}`}
            style={{
              opacity: animating ? 0 : 1,
              transition: "opacity 0.2s ease",
            }}
          >
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-sm flex-shrink-0 mt-0.5"
              style={{ background: "#E8A020" }}>
              <Zap size={8} fill="#000" color="#000" />
              <span className="text-[9px] font-semibold tracking-wider uppercase" style={{ color: "#000" }}>
                {labelText}
              </span>
            </div>
            <span className="text-xs font-semibold leading-snug line-clamp-2 group-hover:text-[#E8A020] transition-colors"
              style={{ color: "rgba(255,255,255,0.9)" }}>
              {active.title}
            </span>
          </Link>

          {/* Screen reader live region */}
          <div aria-live="polite" aria-atomic="true" className="sr-only">
            Story {current + 1} of {items.length}: {active.title}
          </div>

          <div className="flex items-center justify-between pb-2">
            <span className="text-[9px] font-bold tracking-wide uppercase" style={{ color: active.category_color }}>
              {active.category_name}
            </span>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1">
                {items.slice(0, 8).map((item, i) => (
                  <button key={item.id} onClick={() => goTo(i)}
                    className="rounded-full transition-all duration-300 p-1"
                    style={{
                      minWidth: "12px",
                      minHeight: "12px",
                      width: i === current ? "14px" : "6px",
                      height: "6px",
                      background: i === current ? "#E8A020" : "rgba(255,255,255,0.3)",
                    }}
                    aria-label={`Story ${i + 1}${i === current ? " (current)" : ""}`}
                    aria-current={i === current ? "true" : undefined} />
                ))}
              </div>
              <button onClick={prev}
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors"
                style={{ color: "rgba(255,255,255,0.6)" }} aria-label="Previous story">
                <ChevronLeft size={14} />
              </button>
              <button onClick={next}
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors"
                style={{ color: "rgba(255,255,255,0.6)" }} aria-label="Next story">
                <ChevronRight size={14} />
              </button>
              <button
                onClick={() => setManuallyPaused(v => !v)}
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-white/10 transition-colors"
                style={{ color: "rgba(255,255,255,0.6)" }}
                aria-label={manuallyPaused ? "Resume auto-rotation" : "Pause auto-rotation"}
              >
                {manuallyPaused ? <Play size={12} /> : <Pause size={12} />}
              </button>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center h-10 gap-0">
          <div className="flex items-center gap-1.5 px-3 h-full flex-shrink-0" style={{ background: "#E8A020" }}>
            <Zap size={10} fill="#000" color="#000" />
            <span className="text-[10px] font-semibold tracking-[0.06em] uppercase" style={{ color: "#000" }}>
              {labelText}
            </span>
          </div>
          <div className="w-px h-5 flex-shrink-0" style={{ background: "rgba(255,255,255,0.1)" }} />

          {/* Screen reader live region */}
          <div aria-live="polite" aria-atomic="true" className="sr-only">
            Story {current + 1} of {items.length}: {active.title}
          </div>

          <Link href={`/article/${active.slug}`}
            className="flex-1 min-w-0 px-4 flex items-center gap-3 group"
            aria-label={`${labelText}: ${active.title}`}
            style={{
              opacity: animating ? 0 : 1,
              transition: "opacity 0.2s ease",
            }}>
            <span className="flex-shrink-0 text-[9px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-sm"
              style={{
                background: `${active.category_color}20`,
                color: active.category_color,
                border: `1px solid ${active.category_color}40`,
              }}>
              {active.category_name}
            </span>
            <span className="text-xs font-semibold truncate group-hover:text-[#E8A020] transition-colors duration-150"
              style={{ color: "rgba(255,255,255,0.88)" }}>
              {active.title}
            </span>
            <ChevronRight size={12}
              className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-150 -ml-1 group-hover:translate-x-0.5"
              style={{ color: "#E8A020" }} />
          </Link>

          <div className="flex items-center gap-1 pr-2 flex-shrink-0">
            <span className="text-[10px] font-mono tabular-nums mr-1" style={{ color: "rgba(255,255,255,0.4)" }}>
              {String(current + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}
            </span>
            <div className="h-4 w-px mr-1" style={{ background: "rgba(255,255,255,0.1)" }} />
            <button onClick={prev}
              className="w-8 h-8 flex items-center justify-center rounded transition-colors hover:bg-white/10"
              style={{ color: "rgba(255,255,255,0.6)" }} aria-label="Previous story">
              <ChevronLeft size={13} />
            </button>
            <button onClick={next}
              className="w-8 h-8 flex items-center justify-center rounded transition-colors hover:bg-white/10"
              style={{ color: "rgba(255,255,255,0.6)" }} aria-label="Next story">
              <ChevronRight size={13} />
            </button>
            <button
              onClick={() => setManuallyPaused(v => !v)}
              className="w-8 h-8 flex items-center justify-center rounded transition-colors hover:bg-white/10"
              style={{ color: "rgba(255,255,255,0.6)" }}
              aria-label={manuallyPaused ? "Resume auto-rotation" : "Pause auto-rotation"}
            >
              {manuallyPaused ? <Play size={11} /> : <Pause size={11} />}
            </button>
          </div>
        </div>

        {!isPaused && (
          <div className="h-px w-full" style={{ background: "rgba(255,255,255,0.06)" }}>
            <div key={current} className="h-full"
              style={{
                background: "#E8A020",
                width: "100%",
                transformOrigin: "left",
                animation: "tickerProgress 3.5s linear forwards",
              }} />
          </div>
        )}
      </div>
    </div>
  )
}
