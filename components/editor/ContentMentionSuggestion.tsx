import React, { useState, useEffect, useRef, useCallback } from "react"
import { type SuggestionProps } from "@tiptap/suggestion"
import { Loader2, Link as LinkIcon, Film } from "lucide-react"

interface SearchResult {
  id: string
  title: string
  slug: string
  excerpt?: string
  cover_image?: string | null
  author_name?: string
  published_at?: string | null
  category_name?: string
  category_color?: string
  contentType: "article" | "mangobite"
}

const ARTICLE_URL_PATTERN = /(?:https?:\/\/)?(?:www\.)?(?:mangopeoplenews\.com|localhost:3000)\/article\/([a-z0-9-]+)/i
const MANGOBITE_URL_PATTERN = /(?:https?:\/\/)?(?:www\.)?(?:mangopeoplenews\.com|localhost:3000)\/mango-bite\/([a-z0-9-]+)/i

function extractFromUrl(input: string): { slug: string; type: "article" | "mangobite" } | null {
  const articleMatch = input.trim().match(ARTICLE_URL_PATTERN)
  if (articleMatch) return { slug: articleMatch[1], type: "article" }
  const mangoMatch = input.trim().match(MANGOBITE_URL_PATTERN)
  if (mangoMatch) return { slug: mangoMatch[1], type: "mangobite" }
  return null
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

export default function ContentMentionSuggestion({
  query,
  command,
}: SuggestionProps) {
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [autoSuggestions, setAutoSuggestions] = useState<SearchResult[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const searchContent = useCallback(async (searchQuery: string) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    try {
      const [articlesRes, mangoRes] = await Promise.all([
        fetch(
          `/api/backend/articles?search=${encodeURIComponent(searchQuery)}&limit=5`,
          { signal: controller.signal }
        ),
        fetch(
          `/api/backend/mango-bites?search=${encodeURIComponent(searchQuery)}&limit=5`,
          { signal: controller.signal }
        ),
      ])

      const [articlesJson, mangoJson] = await Promise.all([
        articlesRes.json(),
        mangoRes.json(),
      ])

      const articleResults: SearchResult[] =
        articlesJson.success && Array.isArray(articlesJson.data)
          ? articlesJson.data.slice(0, 5).map((a: any) => ({
              id: a.id,
              title: a.title,
              slug: a.slug,
              excerpt: a.excerpt,
              cover_image: a.cover_image,
              author_name: a.author_name,
              published_at: a.published_at,
              category_name: a.category_name,
              category_color: a.category_color,
              contentType: "article" as const,
            }))
          : []

      const mangoResults: SearchResult[] =
        mangoJson.success && Array.isArray(mangoJson.data)
          ? mangoJson.data.slice(0, 5).map((m: any) => ({
              id: m.id,
              title: m.title,
              slug: m.slug,
              contentType: "mangobite" as const,
            }))
          : []

      setResults([...articleResults, ...mangoResults].slice(0, 8))
    } catch (err: any) {
      if (err?.name !== "AbortError") setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAutoSuggestions = useCallback(async () => {
    try {
      const [articlesRes, mangoRes] = await Promise.all([
        fetch("/api/backend/articles?limit=3"),
        fetch("/api/backend/mango-bites?limit=3"),
      ])

      const [articlesJson, mangoJson] = await Promise.all([
        articlesRes.json(),
        mangoRes.json(),
      ])

      const articleSuggestions: SearchResult[] =
        articlesJson.success && Array.isArray(articlesJson.data)
          ? articlesJson.data.slice(0, 3).map((a: any) => ({
              id: a.id,
              title: a.title,
              slug: a.slug,
              excerpt: a.excerpt,
              author_name: a.author_name,
              published_at: a.published_at,
              category_name: a.category_name,
              category_color: a.category_color,
              contentType: "article" as const,
            }))
          : []

      const mangoSuggestions: SearchResult[] =
        mangoJson.success && Array.isArray(mangoJson.data)
          ? mangoJson.data.slice(0, 3).map((m: any) => ({
              id: m.id,
              title: m.title,
              slug: m.slug,
              contentType: "mangobite" as const,
            }))
          : []

      setAutoSuggestions([...articleSuggestions, ...mangoSuggestions])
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

    const extracted = extractFromUrl(query)
    if (extracted) {
      searchContent(extracted.slug)
      return () => abortRef.current?.abort()
    }

    searchContent(query)
    return () => abortRef.current?.abort()
  }, [query, searchContent])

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
        contentType: item.contentType,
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
  const isUrl = query ? extractFromUrl(query) !== null : false

  return (
    <div ref={containerRef} onKeyDown={handleKeyDown}>
      {isUrl && (
        <div className="flex items-center gap-2 px-4 py-2 text-xs text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
          <LinkIcon size={12} />
          Linking from URL — searching by slug…
        </div>
      )}

      {!isSearching && !loading && autoSuggestions.length > 0 && (
        <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
          Recent content
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-2 px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
          <Loader2 size={14} className="animate-spin" />
          Searching…
        </div>
      )}

      {isEmpty && (
        <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
          No articles or mango-bites found
        </div>
      )}

      {!loading &&
        activeList.map((item, index) => (
          <button
            key={`${item.contentType}-${item.id}`}
            data-selected={index === selectedIndex}
            onClick={() => selectItem(item)}
            onMouseEnter={() => setSelectedIndex(index)}
            className="w-full flex items-start gap-3 px-4 py-2.5 text-left cursor-pointer border-none outline-none"
            style={{
              background:
                index === selectedIndex ? "var(--accent-light)" : "transparent",
            }}
          >
            <div className="flex-shrink-0 mt-0.5">
              {item.contentType === "article" ? (
                <LinkIcon size={14} style={{ color: "#10b981" }} />
              ) : (
                <Film size={14} style={{ color: "#f59e0b" }} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium truncate text-gray-900 dark:text-gray-100 m-0">
                  {item.title}
                </p>
                <span
                  className="text-[10px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0"
                  style={{
                    background:
                      item.contentType === "article"
                        ? "rgba(16,185,129,0.1)"
                        : "rgba(245,158,11,0.1)",
                    color:
                      item.contentType === "article" ? "#10b981" : "#f59e0b",
                  }}
                >
                  {item.contentType === "article" ? "Article" : "Mango-Bite"}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap mt-0.5">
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
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">
                    {item.author_name}
                  </span>
                )}
                {item.published_at && (
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">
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
