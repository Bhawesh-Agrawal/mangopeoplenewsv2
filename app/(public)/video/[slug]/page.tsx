import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ChevronRight, Clock } from "lucide-react"
import { apiFetch } from "@/lib/api/server"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"
import type { VideoArticle } from "@/lib/types"
import { cloudinaryUrl, timeAgo, formatDate } from "@/lib/utils"
import { getVideoThumbnail } from "@/lib/videoUtils"
import VideoPlayer from "@/components/video/VideoPlayer"
import VideoArticleClient from "@/components/video/VideoArticleClient"
import VideoCard from "@/components/video/VideoCard"
import LinkedArticleBanner from "@/components/video/LinkedArticleBanner"
import ArticleEmbedRenderer from "@/components/article/ArticleEmbedRenderer"

export const revalidate = 60

interface PageProps {
  params: Promise<{ slug: string }>
}

async function getVideoData(slug: string) {
  const res = await apiFetch<VideoArticle>(`/videos/${slug}`, { revalidate })
  return res.data || null
}

async function getRelatedData(videoId: string) {
  const res = await apiFetch<VideoArticle[]>(`/videos/${videoId}/related`, { revalidate })
  return res.data || []
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const video = await getVideoData(slug)
  if (!video) {
    return { title: "Video Not Found" }
  }

  const siteUrl = getSiteUrl()
  const title = video.meta_title || video.title
  const desc = video.meta_description || video.excerpt || ""
  const thumbnail = video.cover_image || getVideoThumbnail(video.video_url, video.video_provider) || `${siteUrl}/logo.png`
  const keywords = [
    ...(video.tags?.map(t => t.name) ?? []),
    video.category_name,
  ].filter(Boolean).join(", ")

  return {
    title,
    description: desc,
    keywords,
    openGraph: {
      title,
      description: desc,
      url: `${siteUrl}/video/${slug}`,
      type: "article",
      publishedTime: video.published_at,
      modifiedTime: video.updated_at,
      authors: [video.author_name],
      section: video.category_name,
      tags: video.tags?.map(t => t.name),
      images: [{ url: thumbnail, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [thumbnail],
    },
    alternates: {
      canonical: `/video/${slug}`,
      languages: buildHreflang(`/video/${slug}`, siteUrl),
    },
  }
}

export default async function VideoPage({ params }: PageProps) {
  const { slug } = await params
  const video = await getVideoData(slug)
  if (!video) {
    notFound()
  }

  const related = (await getRelatedData(video.id))
    .filter((v) => v.slug !== slug)
    .slice(0, 8)

  const siteUrl = getSiteUrl()
  const thumbnail = video.cover_image || getVideoThumbnail(video.video_url, video.video_provider) || `${siteUrl}/logo.png`

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": video.title,
    "description": video.excerpt || video.subtitle || "",
    "thumbnailUrl": thumbnail,
    "uploadDate": video.published_at,
    "duration": video.video_duration ? `PT${video.video_duration}S` : undefined,
    "author": {
      "@type": "Person",
      "name": video.author_name,
      "url": `${siteUrl}/user/${video.author_id}`,
    },
    "publisher": {
      "@type": "NewsMediaOrganization",
      "name": "Mango People News",
      "logo": {
        "@type": "ImageObject",
        "url": `${siteUrl}/logo.png`,
      },
    },
    "embedUrl": video.video_type === "embedded" ? video.video_url : undefined,
    "contentUrl": video.video_type === "uploaded" ? video.video_url : undefined,
  }

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": siteUrl },
      { "@type": "ListItem", "position": 2, "name": video.category_name, "item": `${siteUrl}/category/${video.category_slug}` },
      { "@type": "ListItem", "position": 3, "name": video.title },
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
        <div className="page-container">
          <nav className="flex items-center gap-2 py-4 mb-6 text-xs" style={{ color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}>
            <Link href="/" className="transition-opacity hover:opacity-70">Home</Link>
            <ChevronRight size={12} />
            <Link href={`/category/${video.category_slug}`} className="whitespace-nowrap transition-opacity hover:opacity-70 font-medium" style={{ color: "var(--text-secondary)" }}>
              {video.category_name}
            </Link>
            <ChevronRight size={12} />
            <span className="truncate max-w-60" style={{ color: "var(--text-faint)" }}>
              {video.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10 pb-16">
            <article>
              {/* Video Player */}
              <div className="mb-6 rounded-2xl overflow-hidden shadow-lg">
                <VideoPlayer
                  videoUrl={video.video_url}
                  videoType={video.video_type as "uploaded" | "embedded"}
                  videoProvider={video.video_provider}
                  thumbnailUrl={video.cover_image || getVideoThumbnail(video.video_url, video.video_provider) || undefined}
                  title={video.title}
                />
              </div>

              {video.linked_article_id && (
                <LinkedArticleBanner article={video} />
              )}

              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded"
                  style={{ background: video.category_color || "var(--accent)", color: "#fff" }}>
                  {video.category_name}
                </span>
                {video.is_breaking && <span className="breaking-strip">● Breaking</span>}
                {video.is_featured && !video.is_breaking && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wide"
                    style={{ background: "var(--accent-light)", color: "var(--accent-text)" }}>Featured</span>
                )}
              </div>

              <h1 className="font-extrabold text-2xl md:text-3xl lg:text-4xl leading-tight mb-3"
                style={{ color: "var(--text-primary)" }}>
                {video.title}
              </h1>

              {video.subtitle && (
                <p className="serif-text text-lg md:text-xl mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {video.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-3 mb-6 text-xs md:text-sm"
                style={{ color: "var(--text-muted)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
                <Link href={`/user/${video.author_id}`}
                  className="font-bold transition-opacity hover:opacity-70"
                  style={{ color: "var(--text-primary)" }}>
                  {video.author_name}
                </Link>
                <span>•</span>
                <span className="flex items-center gap-1">Published • {formatDate(video.published_at)}</span>
                {video.reading_time && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Clock size={13} />{video.reading_time} min read</span>
                  </>
                )}
              </div>

              {video.ai_summary && (
                <div className="mb-6 p-4 rounded-xl" style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)" }}>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--accent)" }}>
                    AI Summary
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {video.ai_summary}
                  </p>
                </div>
              )}

              {video.body ? (
                <div className="text-body-lg prose-article">
                  <ArticleEmbedRenderer html={video.body} />
                </div>
              ) : video.excerpt ? (
                <div className="text-body-lg"><p>{video.excerpt}</p></div>
              ) : null}

              {video.tags && video.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-10 pt-6" style={{ borderTop: "1px solid var(--border)" }}>
                  {video.tags.map(tag => (
                    <span key={tag.id}
                      className="text-xs font-medium px-3 py-1.5 rounded-full cursor-pointer transition-opacity hover:opacity-70"
                      style={{ background: "var(--bg-subtle)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                      #{tag.name}
                    </span>
                  ))}
                </div>
              )}

              {video.author_id && (
                <div className="mt-12 pt-10" style={{ borderTop: "1px solid var(--border)" }}>
                  <div style={{ borderLeft: "3px solid var(--accent)", paddingLeft: "1.25rem" }}>
                    <div className="flex items-start gap-4">
                      <Link href={`/user/${video.author_id}`} className="shrink-0">
                        <div className="rounded-full overflow-hidden border border-[var(--border)]"
                          style={{ width: "52px", height: "52px", filter: "grayscale(100%)" }}>
                          {(video.author_avatar) ? (
                            <Image src={video.author_avatar} alt={video.author_name}
                              className="w-full h-full object-cover" width={52} height={52} unoptimized sizes="52px" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[var(--bg-subtle)] text-lg font-semibold"
                              style={{ color: "var(--text-secondary)" }}>
                              {video.author_name?.charAt(0)?.toUpperCase() ?? "?"}
                            </div>
                          )}
                        </div>
                      </Link>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 mb-1">
                          <Link href={`/user/${video.author_id}`}
                            className="text-[15px] font-semibold transition-colors hover:text-[var(--accent)]"
                            style={{ color: "var(--text-primary)" }}>
                            {video.author_name}
                          </Link>
                          <span className="text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>Author</span>
                        </div>

                        {video.author_bio && (
                          <p className="text-[13px] leading-relaxed mb-3" style={{ color: "var(--text-secondary)" }}>
                            {video.author_bio}
                          </p>
                        )}

                        <Link href={`/user/${video.author_id}`}
                          className="inline-flex items-center gap-1 text-[13px] font-semibold"
                          style={{ color: "var(--accent)" }}>
                          More videos <ChevronRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <VideoArticleClient video={video} />

              {related.length > 0 && (
                <div className="mt-14 pt-8" style={{ borderTop: "2px solid var(--border)" }}>
                  <h2 className="text-xl font-bold tracking-tight mb-6" style={{ color: "var(--text-primary)" }}>
                    More Mango Lens
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {related.slice(0, 4).map(v => (
                      <VideoCard key={v.id} video={v} size="normal" />
                    ))}
                  </div>
                </div>
              )}
            </article>

            <aside className="hidden lg:block">
              <div className="sticky top-24 space-y-8">
                <div>
                  <div className="pb-3 mb-5" style={{ borderBottom: "2px solid var(--text-primary)" }}>
                    <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-primary)" }}>
                      Trending Stories
                    </h2>
                  </div>
                  <div className="space-y-5">
                    {related.map((v, i) => (
                      <VideoCard key={v.id ?? i} video={v} size="small" />
                    ))}
                  </div>
                </div>

                <div className="py-6" style={{ borderTop: "1px solid var(--border)" }}>
                  <h2 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                    Newsletter
                  </h2>
                  <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Stay informed</p>
                  <p className="text-xs leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
                    Get India&apos;s top business and market stories every morning.
                  </p>
                  <Link href="/#newsletter" className="btn-accent text-sm w-full justify-center">
                    Subscribe free
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  )
}
