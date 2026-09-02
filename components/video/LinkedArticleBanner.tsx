"use client"

import Link from "next/link"
import { BookOpen, ArrowRight } from "lucide-react"
import { cloudinaryUrl } from "@/lib/utils"

interface LinkedArticleBannerProps {
  article: {
    linked_article_id?: string
    linked_article_title?: string
    linked_article_slug?: string
    linked_article_cover?: string
  }
}

export default function LinkedArticleBanner({ article }: LinkedArticleBannerProps) {
  if (!article.linked_article_id || !article.linked_article_slug) return null

  const thumbnail = article.linked_article_cover
    ? cloudinaryUrl(article.linked_article_cover, 240, 135)
    : undefined

  return (
    <div
      className="rounded-2xl p-4 mb-6 flex items-center gap-4"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
      }}
    >
      <Link
        href={`/article/${article.linked_article_slug}`}
        className="group relative shrink-0 rounded-xl overflow-hidden"
        style={{ width: "120px", aspectRatio: "16/9", background: "var(--bg-muted)" }}
      >
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={article.linked_article_title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, var(--bg-subtle), var(--bg-muted))" }}
          >
            <BookOpen size={20} style={{ color: "var(--text-muted)" }} />
          </div>
        )}
      </Link>

      <div className="flex-1 min-w-0">
        <p
          className="text-[11px] font-semibold uppercase tracking-wider mb-1"
          style={{ color: "var(--accent)" }}
        >
          Read the full article
        </p>
        <Link href={`/article/${article.linked_article_slug}`} className="group/block">
          <h3
            className="text-sm font-semibold leading-snug line-clamp-1 transition-colors group-hover/block:text-[var(--accent)]"
            style={{ color: "var(--text-primary)" }}
          >
            {article.linked_article_title}
          </h3>
        </Link>
      </div>

      <Link
        href={`/article/${article.linked_article_slug}`}
        className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg transition-opacity hover:opacity-80 hidden sm:flex items-center gap-1.5"
        style={{
          background: "var(--accent)",
          color: "#fff",
        }}
      >
        Read
        <ArrowRight size={12} />
      </Link>
    </div>
  )
}
