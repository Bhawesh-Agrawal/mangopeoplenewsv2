"use client"

import { memo } from "react"
import Link from "next/link"
import { TrendingUp, Clock, Eye, ArrowRight } from "lucide-react"
import { useTrending } from "@/hooks/useTrending"
import { timeAgo, formatCount } from "@/lib/utils"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"
import type { Article } from "@/lib/types"


const TrendingCard = memo(function TrendingCard({ article, rank }: { article: Article; rank: number }) {
  return (
    <Link href={`/article/${article.slug}`}
      className="group flex flex-col rounded-xl overflow-hidden transition-colors hover:bg-[var(--bg-subtle)]"
      style={{ border: "1px solid var(--border-muted)" }}>
      {article.cover_image && (
        <div className="relative aspect-[16/9] overflow-hidden">
          <ArticleCoverImage
            src={article.cover_image}
            alt={article.title}
            crop={article.cover_crop ?? null}
            cloudW={480}
            cloudH={270}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            noHover
          />
          <span className="absolute top-2 left-2 font-display font-black text-sm leading-none px-2 py-1 rounded-lg select-none"
            style={{ background: rank <= 3 ? "var(--accent)" : "var(--bg-surface)", color: rank <= 3 ? "#fff" : "var(--text-muted)" }}>
            #{rank}
          </span>
        </div>
      )}
      <div className="p-3 flex flex-col gap-1.5">
        {article.category_name && (
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: article.category_color }}>
            {article.category_name}
          </span>
        )}
        <h3 className="text-sm font-bold leading-snug line-clamp-2 transition-colors duration-150 group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}>
          {article.title}
        </h3>
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
          <span className="flex items-center gap-1"><Clock size={10} />{timeAgo(article.published_at)}</span>
          <span>·</span>
          <span>{article.reading_time} min</span>
          {(article.view_count ?? 0) > 0 && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1"><Eye size={10} />{formatCount(article.view_count!)}</span>
            </>
          )}
        </div>
      </div>
    </Link>
  )
})

function TrendingSkeleton() {
  return (
    <div className="page-container py-8 md:py-12">
      <div className="skeleton h-8 w-48 rounded mb-6" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
          <div key={n} className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border-muted)" }}>
            <div className="skeleton aspect-[16/9] w-full" />
            <div className="p-3 space-y-2">
              <div className="skeleton h-2 w-16 rounded" />
              <div className="skeleton h-3 w-full rounded" />
              <div className="skeleton h-3 w-3/4 rounded" />
              <div className="skeleton h-2 w-24 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default memo(function TrendingSection() {
  const { articles, loading } = useTrending(8)

  if (loading) return <TrendingSkeleton />
  if (articles.length === 0) return null

  return (
    <section className="page-container py-8 md:py-12">
      <div className="flex items-center justify-between mb-5 pb-3" style={{ borderBottom: "2px solid var(--border)" }}>
        <div className="flex items-center gap-2">
          <TrendingUp size={18} style={{ color: "var(--accent)" }} />
          <h2 className="font-display font-black uppercase text-lg tracking-wide" style={{ color: "var(--text-primary)" }}>
            Trending Now
          </h2>
        </div>
        <Link href="/trending"
          className="flex items-center gap-1 text-[11px] font-bold tracking-wide uppercase hover:opacity-70 transition-opacity"
          style={{ color: "var(--accent)" }}>
          All <ArrowRight size={11} />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {articles.slice(0, 8).map((article, i) => (
          <TrendingCard key={article.id} article={article} rank={i + 1} />
        ))}
      </div>
    </section>
  )
})
