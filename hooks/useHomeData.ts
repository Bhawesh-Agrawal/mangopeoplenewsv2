"use client"

import { useState, useEffect } from "react"
import { getHomeData } from "@/lib/api/home"
import { apiCache, TTL } from "@/lib/apiCache"
import type { HomeData } from "@/lib/types"

export function useHomeData() {
  const [data, setData] = useState<HomeData | null>(
    () => apiCache.get<HomeData>("home:data"),
  )
  const [loading, setLoading] = useState(
    () => !apiCache.get<HomeData>("home:data"),
  )
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  const refetch = () => {
    apiCache.invalidate("home:data")
    setLoading(true)
    setTick(t => t + 1)
  }

  useEffect(() => {
    let cancelled = false

    if (apiCache.get<HomeData>("home:data")) return

    apiCache
      .getOrFetch<HomeData>(
        "home:data",
        () => getHomeData().then(r => r.data),
        TTL.LIST,
      )
      .then(homeData => {
        if (cancelled) return
        setData(homeData)
        setError(null)
      })
      .catch(() => {
        if (cancelled) return
        setError("Unable to load homepage data. Please try again.")
        setData(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [tick])

  return { data, loading, error, refetch }
}
