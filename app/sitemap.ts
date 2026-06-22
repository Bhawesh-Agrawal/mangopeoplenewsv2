import type { MetadataRoute } from "next"
import { getBackendUrl } from "@/lib/api/auth-helpers"

const SITE_URL = "https://www.mangopeoplenews.com"

interface BackendArticle {
  slug: string
  updated_at?: string
  published_at?: string
  author_id: string
}

interface BackendCategory {
  slug: string
}

const staticPages: MetadataRoute.Sitemap = [
  { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
  { url: `${SITE_URL}/articles`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
  { url: `${SITE_URL}/trending`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
  { url: `${SITE_URL}/newsletter`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
  { url: `${SITE_URL}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
  { url: `${SITE_URL}/team`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
  { url: `${SITE_URL}/privacy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
  { url: `${SITE_URL}/terms`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
  { url: `${SITE_URL}/disclaimer`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
]

function formatDate(value: string | undefined | null): string {
  if (!value) return new Date().toISOString().split("T")[0]
  const d = new Date(value)
  return isNaN(d.getTime()) ? new Date().toISOString().split("T")[0] : d.toISOString().split("T")[0]
}

async function fetchArticles(): Promise<MetadataRoute.Sitemap> {
  try {
    const baseUrl = getBackendUrl()
    const res = await fetch(`${baseUrl}/articles?limit=1000&sort=-published_at`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const json = await res.json()
    const articles: BackendArticle[] = json.data ?? json ?? []
    if (!Array.isArray(articles)) return []
    return articles.map(a => ({
      url: `${SITE_URL}/article/${a.slug}`,
      lastModified: formatDate(a.updated_at || a.published_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }))
  } catch { return [] }
}

async function fetchCategories(): Promise<MetadataRoute.Sitemap> {
  try {
    const baseUrl = getBackendUrl()
    const res = await fetch(`${baseUrl}/categories`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const json = await res.json()
    const categories: BackendCategory[] = json.data ?? json ?? []
    if (!Array.isArray(categories)) return []
    return categories.map(c => ({
      url: `${SITE_URL}/category/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.7,
    }))
  } catch { return [] }
}

async function fetchAuthorIds(): Promise<Set<string>> {
  try {
    const baseUrl = getBackendUrl()
    const res = await fetch(`${baseUrl}/articles?limit=1000&sort=-published_at`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600 },
    })
    if (!res.ok) return new Set()
    const json = await res.json()
    const articles: BackendArticle[] = json.data ?? json ?? []
    if (!Array.isArray(articles)) return new Set()
    return new Set(articles.map(a => a.author_id).filter(Boolean))
  } catch { return new Set() }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, authorIds] = await Promise.all([
    fetchArticles(),
    fetchCategories(),
    fetchAuthorIds(),
  ])

  const authorProfiles: MetadataRoute.Sitemap = [...authorIds].map(id => ({
    url: `${SITE_URL}/user/${id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }))

  return [...staticPages, ...categories, ...articles, ...authorProfiles]
}
