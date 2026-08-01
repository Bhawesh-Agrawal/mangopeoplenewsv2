import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ChevronRight, Clock, Share2, ExternalLink } from "lucide-react"
import { apiFetch } from "@/lib/api/server"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"
import { cloudinaryUrl, timeAgo, formatDate } from "@/lib/utils"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"
import ShareBar from "@/components/article/ShareBar"

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

async function getStoryData(slug: string): Promise<PublicShortStory | null> {
  const res = await apiFetch<PublicShortStory>(`/mango-bites/${slug}`, { revalidate })
  return res.success && res.data ? res.data : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const story = await getStoryData(slug)
  if (!story) {
    return { title: "Story Not Found" }
  }

  const siteUrl = getSiteUrl()
  const title = story.title
  const desc = story.short_story_content
    ? story.short_story_content.split(/\s*[•\u2022\u25CF\u25AA]\s*/).filter(Boolean).join(" ").slice(0, 160)
    : `Read "${story.title}" on Mango People News`
  const image = story.hero_image_url
    ? cloudinaryUrl(story.hero_image_url, 1200, 630)
    : `${siteUrl}/logo.png`

  return {
    title,
    description: desc,
    openGraph: {
      title,
      description: desc,
      url: `${siteUrl}/mango-bite/${slug}`,
      type: "article",
      publishedTime: story.created_at,
      modifiedTime: story.updated_at || story.created_at,
      authors: story.author ? [story.author] : undefined,
      section: "Mango Bites",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [image],
    },
    alternates: {
      canonical: `/mango-bite/${slug}`,
      languages: buildHreflang(`/mango-bite/${slug}`, siteUrl),
    },
    other: {
      publisher: "Mango People News",
    },
  }
}

export default async function StoryPage({ params }: PageProps) {
  const { slug } = await params
  const story = await getStoryData(slug)

  if (!story) {
    notFound()
  }

  const siteUrl = getSiteUrl()

  const bullets = story.short_story_content
    ? story.short_story_content.split(/\s*[•\u2022\u25CF\u25AA]\s*/).map(s => s.trim()).filter(Boolean)
    : []

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": story.title,
    "description": bullets.join(" "),
    "image": story.hero_image_url ? [cloudinaryUrl(story.hero_image_url, 1200, 675)] : [],
    "datePublished": story.created_at,
    "dateModified": story.updated_at || story.created_at,
    "author": story.author ? [{
      "@type": "Person",
      "name": story.author,
    }] : [],
    "publisher": {
      "@type": "NewsMediaOrganization",
      "name": "Mango People News",
      "logo": {
        "@type": "ImageObject",
        "url": `${siteUrl}/logo.png`,
      },
    },
    "isPartOf": {
      "@type": "WebSite",
      "name": "Mango People News",
      "url": siteUrl,
    },
  }

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": siteUrl },
      { "@type": "ListItem", "position": 2, "name": "Mango Bites", "item": `${siteUrl}/mango-bites` },
      { "@type": "ListItem", "position": 3, "name": story.title },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div style={{ background: "var(--bg)" }}>
        <div className="page-container max-w-3xl mx-auto">
          <nav className="flex items-center gap-2 pt-2 text-xs" style={{ color: "var(--text-muted)" }}>
            <Link href="/" className="transition-opacity hover:opacity-70">Home</Link>
            <ChevronRight size={12} />
            <Link href="/mango-bites" className="transition-opacity hover:opacity-70">Mango Bites</Link>
            <ChevronRight size={12} />
            <span className="truncate max-w-50" style={{ color: "var(--text-faint)" }}>
              {story.title}
            </span>
          </nav>

          <article className="py-8">
            <h1
              className="font-black text-display-lg leading-tight mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              {story.title}
            </h1>

            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-5 mb-6 text-sm"
              style={{ color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}
            >
              {story.author && (
                <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
                  {story.author}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock size={13} />
                {formatDate(story.created_at)}
              </span>
              {story.source_domain && (
                <a
                  href={story.source_url || `https://${story.source_domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 transition-opacity hover:opacity-70"
                  style={{ color: "var(--text-muted)" }}
                >
                  <ExternalLink size={12} />
                  {story.source_domain}
                </a>
              )}
            </div>

            <ShareBar articleTitle={story.title} />

            {story.hero_image_url && (
              <figure className="mb-8">
                <div className="rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                  <Image
                    src={cloudinaryUrl(story.hero_image_url, 1200, 675)}
                    alt={story.title}
                    width={1200}
                    height={675}
                    className="w-full h-full object-cover"
                    unoptimized
                    priority
                  />
                </div>
              </figure>
            )}

            {bullets.length > 0 && (
              <div className="space-y-4 mb-8">
                {bullets.map((line, i) => (
                  <p
                    key={i}
                    className="text-body-lg leading-relaxed flex gap-2"
                    style={{
                      color: "var(--text-secondary)",
                      wordBreak: "break-word",
                      overflowWrap: "break-word",
                    }}
                  >
                    <span className="flex-shrink-0 font-bold" style={{ color: "var(--accent)" }}>•</span>
                    <span>{line}</span>
                  </p>
                ))}
              </div>
            )}

            <div
              className="flex items-center gap-4 pt-6 mt-8 text-sm"
              style={{ borderTop: "1px solid var(--border)" }}
            >
              <Link
                href="/mango-bites"
                className="font-medium transition-opacity hover:opacity-70"
                style={{ color: "var(--accent)" }}
              >
                ← More Mango Bites
              </Link>
            </div>
          </article>
        </div>
      </div>
    </>
  )
}
