"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { Article, PaginatedResponse } from "@/lib/types"
import { getArticles } from "@/lib/api/articles"
import { apiCache, TTL } from "@/lib/apiCache"

export interface ArticleParams {
  page?: number
  limit?: number
  category?: string
  search?: string
  featured?: boolean
  enabled?: boolean
}

interface UseArticlesReturn {
  articles: Article[]
  loading: boolean
  error: string | null
  pagination: PaginatedResponse<Article>["pagination"] | null
  refetch: () => void
}

export const useArticles = (options: ArticleParams = {}): UseArticlesReturn => {
  const {
    page = 1,
    limit = 10,
    category,
    search,
    featured,
    enabled = true,
  } = options

  const cacheKey = `articles:${page}:${limit}:${category ?? ""}:${search ?? ""}:${featured ?? ""}`

  const [articles, setArticles] = useState<Article[]>(
    () => apiCache.get<Article[]>(cacheKey) ?? [],
  )
  const [loading, setLoading] = useState(
    () => !apiCache.get<Article[]>(cacheKey),
  )
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState<PaginatedResponse<Article>["pagination"] | null>(null)
  const [tick, setTick] = useState(0)

  const lastKey = useRef<string | null>(null)

  const refetch = useCallback(() => {
    apiCache.invalidate(cacheKey)
    setTick(t => t + 1)
  }, [cacheKey])

  useEffect(() => {
    if (!enabled) return

    const stale = apiCache.getStaleOrFetch<Article[]>(
      cacheKey,
      () => getArticles({ page, limit, category, search, featured }).then(r => r.data ?? []),
      TTL.LIST,
      fresh => setArticles(fresh),
    )

    if (stale) {
      setArticles(stale)
      setLoading(false)
      return
    }

    if (lastKey.current === cacheKey) return
    lastKey.current = cacheKey

    setLoading(true)
    setError(null)

    apiCache.getOrFetch<Article[]>(
      cacheKey,
      () => getArticles({ page, limit, category, search, featured }).then(r => {
        if (!r.data?.length) throw new Error("empty")
        setPagination(r.pagination)
        return r.data
      }),
      TTL.LIST,
    )
      .then(data => setArticles(data))
      .catch(() => {
        setError("Unable to load articles. Please check your connection and try again.")
        setArticles([])
      })
      .finally(() => setLoading(false))

  }, [page, limit, category, search, featured, enabled, tick, cacheKey])

  return { articles, loading, error, pagination, refetch }
}
