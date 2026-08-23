"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import { Loader2, Film, BookOpen, Video, Search, X } from "lucide-react"
import { getVideoThumbnail } from "@/lib/videoUtils"

interface EmbedSearchResult {
  id: string
  title: string
  slug: string
  excerpt?: string
  cover_image?: string
  author_name?: string
  published_at?: string
  category_name?: string
  category_color?: string
  embedType: "video" | "mangobite"
  video_url?: string
  video_type?: string
  video_provider?: string
  video_duration?: number
  hero_image_url?: string
  short_story_content?: string
}

interface ContentEmbedSuggestionProps {
  onSelect: (item: EmbedSearchResult) => void
  onClose: () => void
}

export default function ContentEmbedSuggestion({ onSelect, onClose }: ContentEmbedSuggestionProps) {
  const [activeTab, setActiveTab] = useState<"all" | "video" | "mangobite">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<EmbedSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const search = useCallback(async (query: string, tab: string) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    try {
      const searches: Promise<any>[] = []

      if (tab === "all" || tab === "video") {
        searches.push(
          fetch(`/api/backend/videos?search=${encodeURIComponent(query)}&limit=6`, { signal: controller.signal })
            .then(r => r.json())
            .then(json => {
              if (!json.success || !Array.isArray(json.data)) return []
              return json.data.map((v: any) => ({
                id: v.id,
                title: v.title,
                slug: v.slug,
                excerpt: v.excerpt,
                cover_image: v.cover_image,
                author_name: v.author_name,
                published_at: v.published_at,
                category_name: v.category_name,
                category_color: v.category_color,
                embedType: "video" as const,
                video_url: v.video_url,
                video_type: v.video_type,
                video_provider: v.video_provider,
                video_duration: v.video_duration,
              }))
            })
            .catch(() => [])
        )
      }

      if (tab === "all" || tab === "mangobite") {
        searches.push(
          fetch(`/api/backend/mango-bites?search=${encodeURIComponent(query)}&limit=6`, { signal: controller.signal })
            .then(r => r.json())
            .then(json => {
              if (!json.success || !Array.isArray(json.data)) return []
              return json.data.map((m: any) => ({
                id: m.id,
                title: m.title,
                slug: m.slug,
                short_story_content: m.short_story_content,
                hero_image_url: m.hero_image_url,
                author_name: m.author,
                published_at: m.created_at,
                embedType: "mangobite" as const,
              }))
            })
            .catch(() => [])
        )
      }

      const allResults = await Promise.all(searches)
      const merged = allResults.flat().slice(0, 10)
      setResults(merged)
      setSelectedIndex(0)
    } catch (err: any) {
      if (err?.name !== "AbortError") setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!searchQuery.trim()) {
      search("", activeTab)
      return
    }
    const timer = setTimeout(() => search(searchQuery, activeTab), 300)
    return () => clearTimeout(timer)
  }, [searchQuery, activeTab, search])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex(i => (i + results.length - 1) % results.length)
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex(i => (i + 1) % results.length)
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault()
        if (results[selectedIndex]) onSelect(results[selectedIndex])
      } else if (e.key === "Escape") {
        onClose()
      }
    },
    [results, selectedIndex, onSelect, onClose]
  )

  const getThumbnail = (item: EmbedSearchResult) => {
    if (item.embedType === "video") {
      return item.cover_image || (item.video_url ? getVideoThumbnail(item.video_url, item.video_provider) : null) || null
    }
    return item.hero_image_url || null
  }

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        borderRadius: "12px",
        boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
        width: "100%",
        maxWidth: "420px",
        maxHeight: "420px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div style={{ padding: "10px 12px 8px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 10px",
              borderRadius: "8px",
              background: "var(--bg-subtle)",
              border: "1px solid var(--border)",
            }}
          >
            <Search size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            <input
              ref={inputRef}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search videos & stories…"
              style={{
                flex: 1,
                border: "none",
                background: "none",
                outline: "none",
                fontSize: "13px",
                color: "var(--text-primary)",
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--text-muted)" }}
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              padding: "4px",
              cursor: "pointer",
              color: "var(--text-muted)",
              borderRadius: "4px",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px" }}>
          {([
            { key: "all", label: "All", icon: null },
            { key: "video", label: "Mango Lens", icon: <Video size={12} /> },
            { key: "mangobite", label: "Mango Bite", icon: <BookOpen size={12} /> },
          ] as const).map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 10px",
                borderRadius: "6px",
                border: "none",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.15s",
                background: activeTab === tab.key ? (tab.key === "video" ? "rgba(59,130,246,0.1)" : tab.key === "mangobite" ? "rgba(245,158,11,0.1)" : "var(--accent-light)") : "transparent",
                color: activeTab === tab.key ? (tab.key === "video" ? "#3b82f6" : tab.key === "mangobite" ? "#f59e0b" : "var(--accent)") : "var(--text-muted)",
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "16px", justifyContent: "center", color: "var(--text-muted)", fontSize: "13px" }}>
            <Loader2 size={14} className="animate-spin" />
            Searching…
          </div>
        )}

        {!loading && results.length === 0 && (
          <div style={{ padding: "24px 16px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>
            {searchQuery ? "No results found" : "Start typing to search"}
          </div>
        )}

        {!loading && results.map((item, index) => {
          const thumb = getThumbnail(item)
          const isVideo = item.embedType === "video"

          return (
            <button
              key={`${item.embedType}-${item.id}`}
              onClick={() => onSelect(item)}
              onMouseEnter={() => setSelectedIndex(index)}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                width: "100%",
                padding: "10px 12px",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                transition: "background 0.1s",
                background: index === selectedIndex ? "var(--accent-light)" : "transparent",
                borderBottom: "1px solid var(--border)",
              }}
            >
              {/* Thumbnail */}
              <div
                style={{
                  width: "56px",
                  height: "36px",
                  borderRadius: "6px",
                  overflow: "hidden",
                  flexShrink: 0,
                  background: "var(--bg-subtle)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {thumb ? (
                  <img src={thumb} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  isVideo ? <Video size={16} style={{ color: "var(--text-muted)" }} /> : <BookOpen size={16} style={{ color: "var(--text-muted)" }} />
                )}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                  <span
                    style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      padding: "1px 5px",
                      borderRadius: "3px",
                      background: isVideo ? "rgba(59,130,246,0.1)" : "rgba(245,158,11,0.1)",
                      color: isVideo ? "#3b82f6" : "#f59e0b",
                    }}
                  >
                    {isVideo ? "Lens" : "Bite"}
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.title}
                  </span>
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.author_name || item.category_name || item.excerpt?.slice(0, 60) || ""}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
