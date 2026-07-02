import React, { useState, useEffect, useRef, useCallback } from "react"
import { type SuggestionProps } from "@tiptap/suggestion"
import { Loader2, Link as LinkIcon, User } from "lucide-react"

interface SearchResult {
  id: string
  title: string
  slug: string
  excerpt: string
  cover_image: string | null
  author_name: string
  published_at: string | null
  category_name: string
  category_color: string
}

const URL_PATTERN = /(?:https?:\/\/)?(?:www\.)?(?:mangopeoplenews\.com|localhost:3000)\/article\/([a-z0-9-]+)/i

function extractSlugFromUrl(input: string): string | null {
  const match = input.trim().match(URL_PATTERN)
  return match ? match[1] : null
}

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return ""
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  return `${weeks}w ago`
}

export default function ArticleMentionSuggestion({
  query,
  command,
}: SuggestionProps) {
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [autoSuggestions, setAutoSuggestions] = useState<SearchResult[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const searchArticles = useCallback(async (searchQuery: string) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    try {
      const res = await fetch(
        `/api/backend/articles?search=${encodeURIComponent(searchQuery)}&limit=8`,
        { signal: controller.signal }
      )
      const json = await res.json()
      if (json.success && Array.isArray(json.data)) {
        setResults(json.data.slice(0, 8))
      } else {
        setResults([])
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAutoSuggestions = useCallback(async () => {
    try {
      const res = await fetch("/api/backend/articles?limit=5")
      const json = await res.json()
      if (json.success && Array.isArray(json.data)) {
        setAutoSuggestions(json.data.slice(0, 5))
      }
    } catch {}
  }, [])

  useEffect(() => {
    fetchAutoSuggestions()
  }, [fetchAutoSuggestions])

  useEffect(() => {
    if (!query || query.length < 1) {
      setResults([])
      setLoading(false)
      return
    }

    const slug = extractSlugFromUrl(query)
    if (slug) {
      searchArticles(slug)
      return () => abortRef.current?.abort()
    }

    searchArticles(query)
    return () => abortRef.current?.abort()
  }, [query, searchArticles])

  useEffect(() => {
    setSelectedIndex(0)
  }, [results, autoSuggestions])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const activeItem = container.querySelector('[data-selected="true"]')
    activeItem?.scrollIntoView({ block: "nearest" })
  }, [selectedIndex])

  const selectItem = useCallback(
    (item: SearchResult) => {
      command({
        id: item.id,
        label: item.title,
        slug: item.slug,
        author_name: item.author_name,
        category_name: item.category_name,
        category_color: item.category_color,
      } as any)
    },
    [command]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const list = query && query.length > 0 ? results : autoSuggestions
      if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((i) => (i + list.length - 1) % list.length)
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((i) => (i + 1) % list.length)
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault()
        const item = list[selectedIndex]
        if (item) selectItem(item)
      }
    },
    [results, autoSuggestions, query, selectedIndex, selectItem]
  )

  const activeList = query && query.length > 0 ? results : autoSuggestions
  const isSearching = query && query.length > 0
  const isEmpty = isSearching && !loading && results.length === 0
  const isUrl = query ? extractSlugFromUrl(query) !== null : false

  return (
    <div ref={containerRef} onKeyDown={handleKeyDown}>
      {isUrl && (
        <div
          className="flex items-center gap-2 px-4 py-2 text-xs"
          style={{ color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}
        >
          <LinkIcon size={12} />
          Linking from URL — searching by slug…
        </div>
      )}

      {!isSearching && !loading && autoSuggestions.length > 0 && (
        <div
          className="px-4 py-2 text-xs font-semibold uppercase tracking-wide"
          style={{ color: "#9ca3af" }}
        >
          Recent articles
        </div>
      )}

      {loading && (
        <div
          className="flex items-center gap-2 px-4 py-3 text-sm"
          style={{ color: "#6b7280" }}
        >
          <Loader2 size={14} className="animate-spin" />
          Searching…
        </div>
      )}

      {isEmpty && (
        <div className="px-4 py-3 text-sm" style={{ color: "#6b7280" }}>
          No articles found
        </div>
      )}

      {!loading &&
        activeList.map((item, index) => (
          <button
            key={item.id}
            data-selected={index === selectedIndex}
            onClick={() => selectItem(item)}
            onMouseEnter={() => setSelectedIndex(index)}
            className="w-full flex items-start gap-3 px-4 py-2.5 text-left"
            style={{
              background:
                index === selectedIndex ? "#f0f5ff" : "transparent",
              cursor: "pointer",
              border: "none",
              outline: "none",
            }}
          >
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-medium truncate"
                style={{ color: "#111827", margin: 0 }}
              >
                {item.title}
              </p>
              <div
                className="flex items-center gap-2 flex-wrap"
                style={{ marginTop: "3px" }}
              >
                {item.category_name && (
                  <span
                    className="text-[11px] font-medium px-1.5 py-0.5 rounded"
                    style={{
                      background: `${item.category_color}18`,
                      color: item.category_color,
                    }}
                  >
                    {item.category_name}
                  </span>
                )}
                {item.author_name && (
                  <span
                    className="flex items-center gap-1 text-[11px]"
                    style={{ color: "#9ca3af" }}
                  >
                    <User size={10} />
                    {item.author_name}
                  </span>
                )}
                {item.published_at && (
                  <span
                    className="text-[11px]"
                    style={{ color: "#9ca3af" }}
                  >
                    {timeAgo(item.published_at)}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
    </div>
  )
}
