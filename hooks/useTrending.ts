"use client"

import { useState, useEffect } from "react"
import type { Article } from "@/lib/types"
import { getTrending } from "@/lib/api/articles"
import { apiCache, TTL } from "@/lib/apiCache"

export const useTrending = (limit = 6) => {
  const cacheKey = `trending:${limit}`

  const [articles, setArticles] = useState<Article[]>(
    () => apiCache.get<Article[]>(cacheKey) ?? [],
  )
  const [loading, setLoading] = useState(
    () => !apiCache.get<Article[]>(cacheKey),
  )

  useEffect(() => {
    const cached = apiCache.get<Article[]>(cacheKey)
    if (cached) { setArticles(cached); setLoading(false); return }

    apiCache.getOrFetch<Article[]>(
      cacheKey,
      () => getTrending(limit).then(res => {
        if (!res.data?.length) throw new Error("empty")
        return res.data
      }),
      TTL.TRENDING,
    )
      .then(data => setArticles(data))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false))
  }, [limit, cacheKey])

  return { articles, loading }
}
