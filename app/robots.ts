import type { MetadataRoute } from "next"
import { getSiteUrl, getBackendUrl } from "@/lib/api/auth-helpers"

interface BackendCategory {
  slug: string
  is_active?: boolean
}

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = getSiteUrl()

  const sitemapUrls = [
    `${siteUrl}/sitemap.xml`,
    `${siteUrl}/sitemap-google-news.xml`,
    `${siteUrl}/sitemap-static.xml`,
    `${siteUrl}/sitemap-authors.xml`,
    `${siteUrl}/sitemap-mango-bites.xml`,
    `${siteUrl}/sitemap-videos.xml`,
  ]

  try {
    const baseUrl = getBackendUrl()
    const res = await fetch(`${baseUrl}/categories`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600 },
    })
    if (res.ok) {
      const json = await res.json()
      const categories: BackendCategory[] = json.data ?? json ?? []
      if (Array.isArray(categories)) {
        const active = categories.filter(c => c.is_active !== false)
        for (const cat of active) {
          sitemapUrls.push(`${siteUrl}/sitemap-${cat.slug}.xml`)
        }
      }
    }
  } catch {
    // If categories fetch fails, still return core sitemaps
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/account",
          "/saved",
          "/login",
          "/register",
          "/forgot-password",
          "/reset-password",
          "/verify-email",
          "/magic-verify",
          "/search",
        ],
      },
    ],
    sitemap: sitemapUrls,
  }
}
