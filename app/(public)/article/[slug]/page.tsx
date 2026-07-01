import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ChevronRight, Clock, Eye } from "lucide-react"
import { apiFetch } from "@/lib/api/server"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import type { Article } from "@/lib/types"
import { cloudinaryCropUrl, cloudinaryUrl, timeAgo, formatCount, formatDate } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import AISummaryBlock from "@/components/article/AISummaryBlock"
import ArticleClient from "@/components/article/ArticleClient"
import ShareBar from "@/components/article/ShareBar"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"
import AdsterraBanner from "@/components/ads/AdsterraBanner"
import AdsterraNative from "@/components/ads/AdsterraNative"
import { processArticleBody, getDefaultArticleAdConfig } from "@/lib/ads/article-ads"
import ArticleAdInjector from "@/components/ads/ArticleAdInjector"

export const revalidate = 60

interface PageProps {
  params: Promise<{ slug: string }>
}

async function getArticleData(slug: string) {
  const res = await apiFetch<Article>(`/articles/${slug}`, { revalidate })
  return res.data || null
}

async function getRelatedData(articleId: string) {
  const res = await apiFetch<Article[]>(`/articles/${articleId}/related`, { revalidate })
  return res.data || []
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticleData(slug)
  if (!article) {
    return { title: "Article Not Found" }
  }

  const siteUrl = getSiteUrl()
  const title = article.meta_title || article.title
  const desc = article.meta_description || article.excerpt || ""
  const image = article.cover_image ? cloudinaryUrl(article.cover_image, 1200, 630) : `${siteUrl}/logo.png`
  const keywords = [
    ...(article.tags?.map(t => t.name) ?? []),
    article.category_name,
  ].filter(Boolean).join(", ")

  return {
    title,
    description: desc,
    keywords,
    openGraph: {
      title,
      description: desc,
      url: `${siteUrl}/article/${slug}`,
      type: "article",
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
      authors: [article.author_name],
      section: article.category_name,
      tags: article.tags?.map(t => t.name),
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [image],
    },
    alternates: {
      canonical: `/article/${slug}`,
    },
    other: {
      'publisher': 'Mango People News',
    },
  }
}

function CoverImage({ article }: { article: Article }) {
  if (!article.cover_image) return null
  return (
    <ArticleCoverImage
      src={article.cover_image}
      alt={article.title}
      crop={article.cover_crop ?? null}
      cloudW={1280}
      cloudH={720}
      className="w-full rounded-2xl"
      sizes="100vw"
      priority
    />
  )
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params
  const article = await getArticleData(slug)
  if (!article) {
    notFound()
  }

  const related = (await getRelatedData(article.id))
    .filter((a) => a.slug !== slug)
    .slice(0, 8)

  const siteUrl = getSiteUrl()

  const { modifiedBody, adSlots } = article.body
    ? processArticleBody(article.body, getDefaultArticleAdConfig())
    : { modifiedBody: null, adSlots: [] }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": article.title,
    "description": article.excerpt || article.subtitle || "",
    "image": article.cover_image ? [cloudinaryUrl(article.cover_image, 1200, 675)] : [],
    "datePublished": article.published_at,
    "dateModified": article.updated_at || article.published_at,
    "author": [{
      "@type": "Person",
      "name": article.author_name,
      "url": `${siteUrl}/user/${article.author_id}`,
    }],
    "publisher": {
      "@type": "NewsMediaOrganization",
      "name": "Mango People News",
      "logo": {
        "@type": "ImageObject",
        "url": `${siteUrl}/logo.png`,
      },
    },
  }

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": siteUrl },
      { "@type": "ListItem", "position": 2, "name": article.category_name, "item": `${siteUrl}/category/${article.category_slug}` },
      { "@type": "ListItem", "position": 3, "name": article.title },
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
          <nav className="flex items-center gap-2 pt-2 text-xs" style={{ color: "var(--text-muted)" }}>
            <Link href="/" className="transition-opacity hover:opacity-70">Home</Link>
            <ChevronRight size={12} />
            <Link href={`/category/${article.category_slug}`} className="transition-opacity hover:opacity-70">
              {article.category_name}
            </Link>
            <ChevronRight size={12} />
            <span className="truncate max-w-50" style={{ color: "var(--text-faint)" }}>
              {article.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-12 pb-16">
            <article>
              <div className="flex items-center gap-2 mb-4">
                {article.is_breaking && <span className="breaking-strip">● Breaking</span>}
              </div>

              <h1 className="font-display font-black text-display-lg leading-tight mb-3"
                style={{ color: "var(--text-primary)" }}>
                {article.title}
              </h1>

              {article.subtitle && (
                <p className="serif-text text-xl mb-5 leading-relaxed hidden md:block" style={{ color: "var(--text-secondary)" }}>
                  {article.subtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-5 mb-3 text-sm"
                style={{ color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}>
                <Link href={`/user/${article.author_id}`}
                  className="font-medium transition-opacity hover:opacity-70"
                  style={{ color: "var(--text-secondary)" }}>
                  {article.author_name}
                </Link>
                <span className="flex items-center gap-1"><Clock size={13} />{formatDate(article.published_at)}</span>
                <span className="flex items-center gap-1"><Clock size={13} />{article.reading_time} min read</span>
                <span className="flex items-center gap-1"><Eye size={13} />{formatCount(article.view_count)} views</span>
              </div>

              <ShareBar articleTitle={article.title} />

              {article.cover_image && (
                <figure className="mb-8">
                  <div className="img-zoom rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                    <CoverImage article={article} />
                  </div>
                </figure>
              )}

              {article.ai_summary && <AISummaryBlock summary={article.ai_summary} />}

              {modifiedBody ? (
                <div className="article-body prose-article">
                  <div dangerouslySetInnerHTML={{ __html: modifiedBody }} />
                </div>
              ) : article.excerpt ? (
                <div className="article-body"><p>{article.excerpt}</p></div>
              ) : null}

              <ArticleAdInjector slots={adSlots} />

              {article.tags && article.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-10 pt-6" style={{ borderTop: "1px solid var(--border)" }}>
                  {article.tags.map(tag => (
                    <span key={tag.id}
                      className="text-xs font-medium px-3 py-1.5 rounded-full cursor-pointer transition-opacity hover:opacity-70"
                      style={{ background: "var(--bg-subtle)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                      #{tag.name}
                    </span>
                  ))}
                </div>
              )}

              {article.author_id && (
                <div className="mt-12 pt-12" style={{ borderTop: "1px solid var(--border)" }}>
                  <div style={{ borderLeft: "3px solid var(--accent)", paddingLeft: "1.25rem" }}>
                    <div className="flex items-start gap-4">
                      <Link href={`/user/${article.author_id}`} className="shrink-0">
                        <div className="rounded-full overflow-hidden border border-[var(--border)]"
                          style={{ width: "52px", height: "52px", filter: "grayscale(100%)" }}>
                          {(article.author_avatar) ? (
                            <Image src={article.author_avatar} alt={article.author_name}
                              className="w-full h-full object-cover" width={52} height={52} unoptimized sizes="52px" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[var(--bg-subtle)] text-lg font-semibold"
                              style={{ color: "var(--text-secondary)" }}>
                              {article.author_name?.charAt(0)?.toUpperCase() ?? "?"}
                            </div>
                          )}
                        </div>
                      </Link>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 mb-1">
                          <Link href={`/user/${article.author_id}`}
                            className="text-[15px] font-semibold transition-colors hover:text-[var(--accent)]"
                            style={{ color: "var(--text-primary)" }}>
                            {article.author_name}
                          </Link>
                          <span className="text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>Author</span>
                        </div>

                        {article.author_bio && (
                          <p className="text-[13px] leading-relaxed mb-3" style={{ color: "var(--text-secondary)" }}>
                            {article.author_bio}
                          </p>
                        )}

                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            {article.instagram_profile && (
                              <a href={article.instagram_profile} target="_blank" rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-opacity hover:opacity-70"
                                style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg> Instagram
                              </a>
                            )}
                            {article.twitter_profile && (
                              <a href={article.twitter_profile} target="_blank" rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-opacity hover:opacity-70"
                                style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                                </svg>
                                X
                              </a>
                            )}
                            {article.linkedin_profile && (
                              <a href={article.linkedin_profile} target="_blank" rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-opacity hover:opacity-70"
                                style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg> LinkedIn
                              </a>
                            )}
                          </div>

                          <Link href={`/user/${article.author_id}`}
                            className="inline-flex items-center gap-1 text-[13px] font-semibold"
                            style={{ color: "var(--accent)" }}>
                            More articles <ChevronRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <ArticleClient article={article} />
            </article>

            <aside className="hidden lg:block">
              <div className="sticky top-24 space-y-8">
                <AdsterraBanner
                  adKey="d6e86cf02fe889b919c4b77553264518"
                  width={300}
                  height={250}
                  className="flex justify-center"
                />
                <div>
                  <div className="pb-3 mb-4" style={{ borderBottom: "1px solid var(--border)" }}>
                    <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Related</h2>
                  </div>
                  <div className="space-y-4">
                    {related.map((a, i) => (
                      <Link key={a.id ?? i} href={`/article/${a.slug}`}
                        className="flex items-start gap-3 group">
                        {a.cover_image && (
                          <div className="flex-shrink-0 rounded-lg overflow-hidden" style={{ width: "120px", aspectRatio: "16 / 9" }}>
                            <ArticleCoverImage
                              src={a.cover_image}
                              alt={a.title}
                              crop={a.cover_crop ?? null}
                              cloudW={240}
                              cloudH={135}
                              noHover
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <span className="cat-label block mb-1" style={{ color: a.category_color }}>
                            {a.category_name}
                          </span>
                          <p className="text-sm font-medium leading-snug line-clamp-2 transition-opacity group-hover:opacity-70"
                            style={{ color: "var(--text-primary)" }}>
                            {a.title}
                          </p>
                          <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>{timeAgo(a.published_at)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="py-6" style={{ borderTop: "1px solid var(--border)" }}>
                  <h2 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>
                    Newsletter
                  </h2>
                  <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Stay informed</p>
                  <p className="text-xs leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
                    Get India's top business and market stories every morning.
                  </p>
                  <Link href="/#newsletter" className="btn-accent text-sm w-full justify-center">
                    Subscribe free
                  </Link>
                </div>
                <AdsterraNative />
              </div>
            </aside>
          </div>

          {related.length > 0 && (
            <div className="lg:hidden pb-16">
              <AdsterraBanner
                adKey="8d055c53f1c74b83fa3b87dec958f87b"
                width={320}
                height={50}
                className="flex justify-center"
              />
              <div className="pb-3 mb-5" style={{ borderBottom: "1px solid var(--border)" }}>
                <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Related stories
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((a, i) => (
                  <Link key={a.id ?? i} href={`/article/${a.slug}`}
                    className="flex sm:flex-col gap-3 group">
                    {a.cover_image && (
                      <div className="flex-shrink-0 rounded-lg overflow-hidden sm:w-full sm:flex-shrink" style={{ width: "120px", aspectRatio: "16 / 9" }}>
                        <ArticleCoverImage
                          src={a.cover_image}
                          alt={a.title}
                          crop={a.cover_crop ?? null}
                          cloudW={240}
                          cloudH={135}
                          noHover
                        />
                      </div>
                    )}
                    <div className="flex-1 sm:mt-2">
                      <span className="cat-label text-[10px] block mb-1" style={{ color: a.category_color }}>
                        {a.category_name}
                      </span>
                      <p className="text-sm font-medium leading-snug line-clamp-2 transition-opacity group-hover:opacity-70"
                        style={{ color: "var(--text-primary)" }}>
                        {a.title}
                      </p>
                      <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>{timeAgo(a.published_at)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
