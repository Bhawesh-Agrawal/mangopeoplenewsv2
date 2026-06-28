import { NextResponse } from "next/server"
import { getBackendUrl } from "@/lib/api/auth-helpers"

const SITE_URL = "https://www.mangopeoplenews.com"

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

export async function GET() {
  const now = new Date().toISOString()

  const entries: { loc: string; lastmod: string }[] = [
    { loc: `${SITE_URL}/sitemap-static.xml`, lastmod: now },
    { loc: `${SITE_URL}/sitemap-authors.xml`, lastmod: now },
    { loc: `${SITE_URL}/sitemap-google-news.xml`, lastmod: now },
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
          entries.push({
            loc: `${SITE_URL}/sitemap-${cat.slug}.xml`,
            lastmod: now,
          })
        }
      }
    }
  } catch {
    // If categories fetch fails, still return static + authors
  }

  const sitemaps = entries
    .map(
      e => `  <sitemap>
    <loc>${escapeXml(e.loc)}</loc>
    <lastmod>${e.lastmod}</lastmod>
  </sitemap>`,
    )
    .join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps}
</sitemapindex>`

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  })
}
