import { NextResponse } from "next/server"
import { getBackendUrl, getSiteUrl } from "@/lib/api/auth-helpers"

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

interface BackendArticle {
  slug: string
  title: string
  author_name: string
  category_name: string
  published_at?: string
  updated_at?: string
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function hreflangLinks(loc: string): string {
  return `    <xhtml:link rel="alternate" hreflang="en-in" href="${escapeXml(loc)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(loc)}" />`
}

function formatDate(value: string | undefined | null): string {
  if (!value) return new Date().toISOString()
  const d = new Date(value)
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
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

export async function GET() {
  try {
    const baseUrl = getBackendUrl()
    const siteUrl = getSiteUrl()
    const res = await fetch(
      `${baseUrl}/articles?limit=1000&sort=-published_at&status=published`,
      {
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      },
    )

    if (!res.ok) {
      return xmlResponse(emptyXml())
    }

    const json = await res.json()
    const articles: BackendArticle[] = json.data ?? json ?? []

    if (!Array.isArray(articles) || articles.length === 0) {
      return xmlResponse(emptyXml())
    }

    const now = Date.now()
    const recent = articles.filter(a => {
      if (!a.published_at) return false
      const published = new Date(a.published_at).getTime()
      return now - published <= SEVEN_DAYS_MS
    })

    if (recent.length === 0) {
      return xmlResponse(emptyXml())
    }

    const urls = recent
      .map(a => {
        const lastMod = formatDate(a.updated_at || a.published_at)
        const keywords = `${escapeXml(a.author_name)}, ${escapeXml(a.category_name)}`
        const loc = `${siteUrl}/article/${escapeXml(a.slug)}`
        return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastMod}</lastmod>
${hreflangLinks(loc)}
    <news:news>
      <news:publication>
        <news:name>MangoPeople News</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${formatDate(a.published_at)}</news:publication_date>
      <news:title>${escapeXml(a.title)}</news:title>
      <news:keywords>${keywords}</news:keywords>
    </news:news>
  </url>`
      })
      .join("\n")

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`

    return xmlResponse(xml)
  } catch {
    return xmlResponse(emptyXml())
  }
}

function emptyXml(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
</urlset>`
}
