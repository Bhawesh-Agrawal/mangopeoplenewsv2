import { NextResponse } from "next/server"
import { getBackendUrl, getSiteUrl } from "@/lib/api/auth-helpers"

interface StorySitemapEntry {
  slug: string
  created_at: string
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

export async function GET() {
  const siteUrl = getSiteUrl()

  try {
    const baseUrl = getBackendUrl()
    const res = await fetch(`${baseUrl}/mango-bites-sitemap`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      return new NextResponse(
        `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
</urlset>`,
        {
          status: 200,
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600, s-maxage=3600",
          },
        },
      )
    }

    const json = await res.json()
    const stories: StorySitemapEntry[] = json.data ?? []

    if (!Array.isArray(stories) || stories.length === 0) {
      return new NextResponse(
        `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
</urlset>`,
        {
          status: 200,
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600, s-maxage=3600",
          },
        },
      )
    }

    const urls = stories
      .filter(s => s.slug)
      .map(s => {
        const loc = `${siteUrl}/mango-bite/${escapeXml(s.slug)}`
        const lastmod = s.updated_at || s.created_at || new Date().toISOString()
        return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
${hreflangLinks(loc)}
  </url>`
      })
      .join("\n")

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    })
  } catch {
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
</urlset>`,
      {
        status: 200,
        headers: {
          "Content-Type": "application/xml",
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
        },
      },
    )
  }
}
