"use client"

import { apiCache, TTL } from "@/lib/apiCache"

async function apiFetch<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/backend${input}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.message ?? `Request failed: ${res.status}`)
  }
  return res.json()
}

// ── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardKPIs {
  pageViews: { value: number; change: number }
  uniqueVisitors: { value: number; change: number }
  organicClicks: { value: number; change: number }
  searchImpressions: { value: number; change: number }
  avgEngagementTime: { value: number; change: number }
  publishedArticles: { value: number; change: number }
  viewsTrend: { date: string; pageViews: number; sessions: number }[]
}

export interface TrendPoint {
  date: string
  value: number
}

export interface TopArticle {
  id: string
  title: string
  slug: string
  view_count: number
  like_count: number
  period_views: number
  published_at: string | null
  author_name: string
  category_name: string
}

export interface DecliningArticle {
  id: string
  title: string
  slug: string
  current_views: number
  previous_views: number
  change_pct: number
  author_name: string
  category_name: string
}

export interface HealthStatus {
  status: string
  requestCount: number
  p95Latency: number
  lastChecked: string
}

export async function fetchDashboardKPIs(period = "30d"): Promise<DashboardKPIs | null> {
  const key = `v2:dashboard:kpis:${period}`
  const cached = apiCache.get<DashboardKPIs>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/dashboard/kpis?period=${period}`)
    const data = res?.data as DashboardKPIs
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return null }
}

export async function fetchDashboardTrend(metric = "pageViews", period = "30d"): Promise<TrendPoint[]> {
  const key = `v2:dashboard:trend:${metric}:${period}`
  const cached = apiCache.get<TrendPoint[]>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/dashboard/trend?metric=${metric}&period=${period}`)
    const data = (res?.data ?? []) as TrendPoint[]
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return [] }
}

export async function fetchTopArticles(period = "30d", limit = 10): Promise<TopArticle[]> {
  const key = `v2:dashboard:top:${period}:${limit}`
  const cached = apiCache.get<TopArticle[]>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/dashboard/top-articles?period=${period}&limit=${limit}`)
    const data = (res?.data ?? []) as TopArticle[]
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return [] }
}

export async function fetchDecliningArticles(limit = 10): Promise<DecliningArticle[]> {
  const key = `v2:dashboard:declining:${limit}`
  const cached = apiCache.get<DecliningArticle[]>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/dashboard/declining?limit=${limit}`)
    const data = (res?.data ?? []) as DecliningArticle[]
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return [] }
}

export async function fetchHealth(): Promise<HealthStatus | null> {
  const key = "v2:dashboard:health"
  const cached = apiCache.get<HealthStatus>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch("/admin/v2/dashboard/health")
    const data = res?.data as HealthStatus
    apiCache.set(key, data, 30_000) // 30s cache for health
    return data
  } catch { return null }
}

// ── Analytics ────────────────────────────────────────────────────────────────

export interface AnalyticsOverview {
  pageViews: { date: string; pageViews: number; sessions: number }[]
  visitors: { date: string; activeUsers: number; newUsers: number }[]
  engagement: {
    avgEngagementTime: number
    engagedSessions: number
    engagementRate: number
    bounceRate: number
  }
  sources: { source: string; medium: string; sessions: number; users: number }[]
  devices: { device: string; sessions: number; users: number }[]
  geo: { country: string; sessions: number; users: number }[]
  searchPerformance: {
    rows: { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[]
    totalClicks: number
    totalImpressions: number
  }
}

export interface AnalyticsArticle {
  id: string
  title: string
  slug: string
  published_at: string | null
  total_views: number
  total_likes: number
  total_comments: number
  period_views: number
  period_likes: number
  period_comments: number
  author_name: string
  category_name: string
  category_slug: string
}

export interface AnalyticsArticlesResponse {
  articles: AnalyticsArticle[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export async function fetchAnalyticsOverview(
  period = "30d",
  filters: { source?: string; device?: string; country?: string } = {}
): Promise<AnalyticsOverview | null> {
  const key = `v2:analytics:overview:${period}:${JSON.stringify(filters)}`
  const cached = apiCache.get<AnalyticsOverview>(key)
  if (cached) return cached
  try {
    const params = new URLSearchParams({ period })
    if (filters.source) params.set("source", filters.source)
    if (filters.device) params.set("device", filters.device)
    if (filters.country) params.set("country", filters.country)
    const res: any = await apiFetch(`/admin/v2/analytics/overview?${params.toString()}`)
    const data = res?.data as AnalyticsOverview
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return null }
}

export async function fetchAnalyticsArticles(params: {
  period?: string
  sort?: string
  order?: string
  page?: number
  limit?: number
  category?: string
  author?: string
} = {}): Promise<AnalyticsArticlesResponse | null> {
  const key = `v2:analytics:articles:${JSON.stringify(params)}`
  const cached = apiCache.get<AnalyticsArticlesResponse>(key)
  if (cached) return cached
  try {
    const qs = new URLSearchParams()
    if (params.period) qs.set("period", params.period)
    if (params.sort) qs.set("sort", params.sort)
    if (params.order) qs.set("order", params.order)
    if (params.page) qs.set("page", String(params.page))
    if (params.limit) qs.set("limit", String(params.limit))
    if (params.category) qs.set("category", params.category)
    if (params.author) qs.set("author", params.author)
    const res: any = await apiFetch(`/admin/v2/analytics/articles?${qs.toString()}`)
    const data = res?.data as AnalyticsArticlesResponse
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return null }
}

// ── Search Console ───────────────────────────────────────────────────────────

export interface GSCQuery {
  query: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export interface GSCPage {
  page: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export interface GSCOpportunities {
  highImpressionLowCtr: GSCQuery[]
  positions4to10: GSCQuery[]
  positions11to20: GSCQuery[]
  noClicks: { query: string; impressions: number; position: number }[]
}

export async function fetchGSCQueries(period = "28d", limit = 100): Promise<GSCQuery[]> {
  const key = `v2:gsc:queries:${period}:${limit}`
  const cached = apiCache.get<GSCQuery[]>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/gsc/queries?period=${period}&limit=${limit}`)
    const data = (res?.data ?? []) as GSCQuery[]
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return [] }
}

export async function fetchGSCPages(period = "28d", limit = 100): Promise<GSCPage[]> {
  const key = `v2:gsc:pages:${period}:${limit}`
  const cached = apiCache.get<GSCPage[]>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/gsc/pages?period=${period}&limit=${limit}`)
    const data = (res?.data ?? []) as GSCPage[]
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return [] }
}

export async function fetchGSCOpportunities(period = "28d"): Promise<GSCOpportunities | null> {
  const key = `v2:gsc:opportunities:${period}`
  const cached = apiCache.get<GSCOpportunities>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/gsc/opportunities?period=${period}`)
    const data = res?.data as GSCOpportunities
    apiCache.set(key, data, TTL.LIST)
    return data
  } catch { return null }
}

// ── Operations ───────────────────────────────────────────────────────────────

export interface OperationsRequests {
  timeline: { timestamp: string; requests: number; latency?: number }[]
}

export interface OperationsErrors {
  breakdown: Record<string, number>
  total: number
  errors: number
  errorRate: number | string
}

export interface OperationsHealth {
  health: HealthStatus
  requests: OperationsRequests
  errors: OperationsErrors
}

export async function fetchOperationsRequests(duration = 60): Promise<OperationsRequests | null> {
  const key = `v2:ops:requests:${duration}`
  const cached = apiCache.get<OperationsRequests>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/operations/requests?duration=${duration}`)
    const data = res?.data as OperationsRequests
    apiCache.set(key, data, 30_000)
    return data
  } catch { return null }
}

export async function fetchOperationsErrors(duration = 60): Promise<OperationsErrors | null> {
  const key = `v2:ops:errors:${duration}`
  const cached = apiCache.get<OperationsErrors>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch(`/admin/v2/operations/errors?duration=${duration}`)
    const data = res?.data as OperationsErrors
    apiCache.set(key, data, 30_000)
    return data
  } catch { return null }
}

export async function fetchOperationsHealth(): Promise<OperationsHealth | null> {
  const key = "v2:ops:health"
  const cached = apiCache.get<OperationsHealth>(key)
  if (cached) return cached
  try {
    const res: any = await apiFetch("/admin/v2/operations/health")
    const data = res?.data as OperationsHealth
    apiCache.set(key, data, 30_000)
    return data
  } catch { return null }
}
