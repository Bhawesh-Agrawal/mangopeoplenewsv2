import { NextResponse } from "next/server"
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
  is_active?: boolean
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function formatDate(value: string | undefined | null): string {
  if (!value) return new Date().toISOString()
  const d = new Date(value)
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
}

function wrapXml(urls: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`
}

function emptyXml(): string {
  return wrapXml("")
}

function xmlResponse(body: string): NextResponse {
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  })
}

async function buildStaticSitemap(): Promise<string> {
  const now = new Date().toISOString()

  const staticPages = [
    { loc: SITE_URL, priority: "1.0", changefreq: "daily" },
    { loc: `${SITE_URL}/articles`, priority: "0.9", changefreq: "daily" },
    { loc: `${SITE_URL}/trending`, priority: "0.9", changefreq: "daily" },
    { loc: `${SITE_URL}/newsletter`, priority: "0.8", changefreq: "weekly" },
    { loc: `${SITE_URL}/about`, priority: "0.6", changefreq: "monthly" },
    { loc: `${SITE_URL}/contact`, priority: "0.6", changefreq: "monthly" },
    { loc: `${SITE_URL}/team`, priority: "0.6", changefreq: "monthly" },
    { loc: `${SITE_URL}/privacy`, priority: "0.4", changefreq: "monthly" },
    { loc: `${SITE_URL}/terms`, priority: "0.4", changefreq: "monthly" },
    { loc: `${SITE_URL}/disclaimer`, priority: "0.4", changefreq: "monthly" },
  ]

  try {
    const baseUrl = getBackendUrl()
    const res = await fetch(`${baseUrl}/categories`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    })
    if (res.ok) {
      const json = await res.json()
      const categories: BackendCategory[] = json.data ?? json ?? []
      if (Array.isArray(categories)) {
        const active = categories.filter(c => c.is_active !== false)
        for (const cat of active) {
          staticPages.push({
            loc: `${SITE_URL}/category/${cat.slug}`,
            priority: "0.7",
            changefreq: "daily",
          })
        }
      }
    }
  } catch {
    // If categories fetch fails, still return hardcoded static pages
  }

  const urls = staticPages
    .map(
      p => `  <url>
    <loc>${escapeXml(p.loc)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
    )
    .join("\n")

  return wrapXml(urls)
}

async function buildAuthorsSitemap(): Promise<string> {
  try {
    const baseUrl = getBackendUrl()
    const res = await fetch(`${baseUrl}/articles?limit=1000&sort=-published_at`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    })
    if (!res.ok) {
      console.error(`[sitemap-authors] Backend returned ${res.status}`)
      return emptyXml()
    }
    const json = await res.json()
    const articles: BackendArticle[] = json.data ?? json ?? []
    console.log(`[sitemap-authors] Got ${articles.length} articles, first author_id:`, articles[0]?.author_id)
    if (!Array.isArray(articles)) return emptyXml()

    const uniqueAuthorIds = [...new Set(articles.map(a => a.author_id).filter(Boolean))]
    console.log(`[sitemap-authors] Unique author IDs:`, uniqueAuthorIds)
    if (uniqueAuthorIds.length === 0) return emptyXml()

    const now = new Date().toISOString()
    const urls = uniqueAuthorIds
      .map(
        id => `  <url>
    <loc>${SITE_URL}/user/${escapeXml(id)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.5</priority>
  </url>`,
      )
      .join("\n")

    return wrapXml(urls)
  } catch {
    return emptyXml()
  }
}

async function buildCategorySitemap(slug: string): Promise<string> {
  try {
    const baseUrl = getBackendUrl()
    const res = await fetch(
      `${baseUrl}/articles?category=${encodeURIComponent(slug)}&limit=1000&sort=-published_at`,
      {
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      },
    )
    if (!res.ok) return emptyXml()

    const json = await res.json()
    const articles: BackendArticle[] = json.data ?? json ?? []
    if (!Array.isArray(articles) || articles.length === 0) return emptyXml()

    const urls = articles
      .map(a => {
        const lastMod = formatDate(a.updated_at || a.published_at)
        return `  <url>
    <loc>${SITE_URL}/article/${escapeXml(a.slug)}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
      })
      .join("\n")

    return wrapXml(urls)
  } catch {
    return emptyXml()
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params

  let xml: string
  if (slug === "static") {
    xml = await buildStaticSitemap()
  } else if (slug === "authors") {
    xml = await buildAuthorsSitemap()
  } else {
    xml = await buildCategorySitemap(slug)
  }

  return xmlResponse(xml)
}
