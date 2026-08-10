"use client"

import { memo, useMemo } from "react"
import Link from "next/link"
import { Clock, Play } from "lucide-react"
import { cloudinaryCropUrl, timeAgo, formatCount } from "@/lib/utils"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"
import type { Article, Category, Quote, VideoArticle } from "@/lib/types"
import { getVideoThumbnail, formatDuration } from "@/lib/videoUtils"
import MarketTicker from "@/components/ui/MarketTicker"

const ArticleCover = memo(function ArticleCover({ article, className = "" }: { article: Article; className?: string }) {
  if (!article.cover_image) return null
  return (
    <ArticleCoverImage
      src={article.cover_image}
      alt={article.title}
      crop={article.cover_crop ?? null}
      cloudW={720}
      cloudH={405}
      className={`rounded-lg ${className}`}
    />
  )
})

const ColDivider = () => (
  <>
    <div className="hidden md:block w-px self-stretch flex-shrink-0" style={{ background: "var(--border-muted)" }} />
    <div className="block md:hidden w-full h-px my-6" style={{ background: "var(--border-muted)" }} />
  </>
)

const RowDivider = () => (
  <div className="w-full h-px my-6 md:my-8" style={{ background: "var(--border-muted)" }} />
)

const Meta = memo(function Meta({ article }: { article: Article }) {
  return (
    <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs mt-2.5" style={{ color: "var(--text-muted)" }}>
      <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>{article.author_name}</span>
      <span>·</span>
      <span className="flex items-center gap-1"><Clock size={10} />{timeAgo(article.published_at)}</span>
      <span>·</span>
      <span>{article.reading_time} min</span>
    </div>
  )
})

const ArticleCell = memo(function ArticleCell({
  article,
  size = "md",
  reserveBadge = false,
}: {
  article: Article
  size?: "lg" | "md" | "sm"
  reserveBadge?: boolean
}) {
  const headingSize =
    size === "lg" ? "clamp(22px, 3vw, 30px)" :
      size === "md" ? "clamp(17px, 2.2vw, 22px)" :
        "clamp(14px, 1.8vw, 17px)"

  const excerptLines = size === "lg" ? 4 : size === "md" ? 3 : 2

  return (
    <Link href={`/article/${article.slug}`} className="group flex flex-col h-full">
      {(article.is_breaking || reserveBadge) && (
        <div className="mb-2.5" style={{ minHeight: "22px" }}>
          {article.is_breaking && <span className="breaking-strip">● Breaking</span>}
        </div>
      )}
      <h3 className="font-bold leading-tight tracking-tight transition-colors duration-150 group-hover:text-[var(--accent)]"
        style={{ fontSize: headingSize, color: "var(--text-primary)" }}>
        {article.title}
      </h3>
      {article.subtitle && (
        <p className="text-sm font-medium leading-relaxed mt-2" style={{ color: "var(--text-secondary)" }}>
          {article.subtitle}
        </p>
      )}
      {article.excerpt && (
        <p className="text-sm leading-relaxed mt-2" style={{
          color: "var(--text-secondary)",
          display: "-webkit-box",
          WebkitLineClamp: excerptLines,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}>
          {article.excerpt}
        </p>
      )}
      <Meta article={article} />
      <div className="mt-4 flex-1">
        {article.cover_image ? (
          <ArticleCover article={article} />
        ) : (
          <div>
            {article.body && (
              <p className="text-sm leading-relaxed" style={{
                color: "var(--text-secondary)",
                display: "-webkit-box",
                WebkitLineClamp: size === "lg" ? 8 : 5,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
                dangerouslySetInnerHTML={{
                  __html: article.body.replace(/<[^>]*>/g, " ").slice(0, 600),
                }} />
            )}
            {!article.body && article.excerpt && (
              <p className="text-sm leading-relaxed" style={{
                color: "var(--text-secondary)",
                display: "-webkit-box",
                WebkitLineClamp: size === "lg" ? 6 : 4,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}>
                {article.excerpt}
              </p>
            )}
            <span className="inline-block mt-3 text-xs font-bold tracking-wide uppercase group-hover:opacity-70 transition-opacity"
              style={{ color: "var(--accent)" }}>
              Read more →
            </span>
          </div>
        )}
      </div>
    </Link>
  )
})

const SmallStackCard = memo(function SmallStackCard({ article }: { article: Article }) {
  return (
    <Link href={`/article/${article.slug}`}
      className="group py-3 flex items-start gap-3"
      style={{ borderBottom: "1px solid var(--border-muted)" }}>
      {article.cover_image && (
        <ArticleCoverImage
          src={article.cover_image}
          alt={article.title}
          crop={article.cover_crop ?? null}
          cloudW={240}
          cloudH={135}
          className="flex-shrink-0 rounded-lg"
          style={{ width: "120px" }}
          noHover
        />
      )}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold leading-tight tracking-tight line-clamp-2 transition-colors duration-150 group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}>
          {article.title}
        </h4>
        {article.excerpt && (
          <p className="text-xs leading-relaxed mt-1 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center gap-1.5 text-[11px] mt-1.5" style={{ color: "var(--text-muted)" }}>
          <Clock size={10} />{timeAgo(article.published_at)}<span>·</span>{article.reading_time} min
        </div>
      </div>
    </Link>
  )
})

const VideoStackCard = memo(function VideoStackCard({ video }: { video: VideoArticle }) {
  const thumbnail = video.cover_image || getVideoThumbnail(video.video_url, video.video_provider) || undefined
  return (
    <Link href={`/video/${video.slug}`}
      className="group py-3 flex items-start gap-3"
      style={{ borderBottom: "1px solid var(--border-muted)" }}>
      <div className="relative flex-shrink-0 rounded-lg overflow-hidden" style={{ width: "120px", aspectRatio: "16/9", background: "var(--bg-muted)" }}>
        {thumbnail ? (
          <img src={thumbnail} alt={video.title} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center"><Play size={20} style={{ color: "var(--text-muted)" }} /></div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(200,130,10,0.9)", color: "#fff" }}>
            <Play size={14} fill="currentColor" className="ml-0.5" />
          </div>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold leading-tight tracking-tight line-clamp-2 transition-colors duration-150 group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}>
          {video.title}
        </h4>
        {video.excerpt && (
          <p className="text-xs leading-relaxed mt-1 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
            {video.excerpt}
          </p>
        )}
        <div className="flex items-center gap-1.5 text-[11px] mt-1.5" style={{ color: "var(--text-muted)" }}>
          <Clock size={10} />{timeAgo(video.published_at)}<span>·</span>
          {video.video_duration != null && <span>{formatDuration(video.video_duration)}</span>}
        </div>
      </div>
    </Link>
  )
})

function Layout1({ articles }: { articles: Article[] }) {
  return <ArticleCell article={articles[0]} size="lg" />
}

function Layout2({ articles }: { articles: Article[] }) {
  const anyBreaking = articles.slice(0, 2).some(a => a.is_breaking)
  return (
    <div className="flex flex-col md:flex-row gap-0 md:gap-8 items-stretch">
      <div className="flex-1"><ArticleCell article={articles[0]} size="md" reserveBadge={anyBreaking} /></div>
      <ColDivider />
      <div className="flex-1"><ArticleCell article={articles[1]} size="md" reserveBadge={anyBreaking} /></div>
    </div>
  )
}

function Layout3({ articles }: { articles: Article[] }) {
  const anyBreakingBottom = [articles[1], articles[2]].some(a => a.is_breaking)
  return (
    <div>
      <ArticleCell article={articles[0]} size="lg" />
      <RowDivider />
      <div className="flex flex-col md:flex-row gap-0 md:gap-8 items-stretch">
        <div className="flex-1"><ArticleCell article={articles[1]} size="md" reserveBadge={anyBreakingBottom} /></div>
        <ColDivider />
        <div className="flex-1"><ArticleCell article={articles[2]} size="md" reserveBadge={anyBreakingBottom} /></div>
      </div>
    </div>
  )
}

function Layout4Plus({ articles, flip }: { articles: Article[]; flip: boolean }) {
  const bottomLeft = flip ? articles[2] : articles[1]
  const bottomRight = flip ? articles[1] : articles[2]
  const stacked = articles.slice(3)
  const anyBreakingBot = [bottomLeft, bottomRight].some(a => a.is_breaking)

  return (
    <div>
      <ArticleCell article={articles[0]} size="lg" />
      <RowDivider />
      <div className="flex flex-col md:flex-row gap-0 md:gap-8 items-start">
        <div className="flex-1"><ArticleCell article={bottomLeft} size="md" reserveBadge={anyBreakingBot} /></div>
        <ColDivider />
        <div className="flex-1"><ArticleCell article={bottomRight} size="md" reserveBadge={anyBreakingBot} /></div>
      </div>
      {stacked.length > 0 && (
        <div className="mt-5 pt-5" style={{ borderTop: "1px solid var(--border-muted)" }}>
          {stacked.slice(0, 3).map(a => (
            <SmallStackCard key={a.id} article={a} />
          ))}
        </div>
      )}
    </div>
  )
}

const CategoryBlock = memo(function CategoryBlock({
  category,
  index,
  categoryArticles,
  categoryVideos,
  marketQuotes,
}: {
  category: Category
  index: number
  categoryArticles: Record<string, Article[]>
  categoryVideos: Record<string, VideoArticle[]>
  marketQuotes: Quote[]
}) {
  const articles = categoryArticles[category.slug] ?? []
  const videos = categoryVideos[category.slug] ?? []
  const flip = index % 2 !== 0
  const isMarkets = category.slug === "market"
  const count = articles.length

  if (count === 0 && videos.length === 0) return null

  return (
    <div id={category.slug} className="py-8 scroll-mt-28" style={{ borderTop: "1px solid var(--border)" }}>
      <div className="flex items-center mb-6">
        <Link href={`/category/${category.slug}`}
          className="flex items-center gap-2.5 min-w-0 group transition-opacity duration-200 hover:opacity-70">
          <div className="w-1.5 h-7 rounded-full flex-shrink-0" style={{ background: category.color }} />
          <h2 className="text-display-lg font-bold tracking-tight uppercase truncate"
            style={{ color: "var(--text-primary)" }}>
            {category.name}
          </h2>
          {category.article_count > 0 && (
            <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-sm tracking-wide uppercase"
              style={{ background: category.color + "15", color: category.color }}>
              {category.article_count} stories
            </span>
          )}
        </Link>
      </div>

      {isMarkets && <MarketTicker quotes={marketQuotes} />}

      {count === 1 && <Layout1 articles={articles} />}
      {count === 2 && <Layout2 articles={articles} />}
      {count === 3 && <Layout3 articles={articles} />}
      {count >= 4 && <Layout4Plus articles={articles} flip={flip} />}

      {videos.length > 0 && (
        <>
          {count > 0 && <RowDivider />}
          <div className="mt-5 pt-5" style={{ borderTop: count > 0 ? undefined : "1px solid var(--border-muted)" }}>
            <div className="flex items-center gap-2 mb-3">
              <Play size={14} style={{ color: "var(--accent)" }} />
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: "var(--accent)" }}>Mango Lens</span>
            </div>
            {videos.slice(0, 3).map(v => (
              <VideoStackCard key={v.id} video={v} />
            ))}
          </div>
        </>
      )}
    </div>
  )
})

export default function CategorySections({
  categories,
  categoryArticles,
  categoryVideos = {},
  marketQuotes,
}: {
  categories: Category[]
  categoryArticles: Record<string, Article[]>
  categoryVideos?: Record<string, VideoArticle[]>
  marketQuotes: Quote[]
}) {
  return (
    <section className="page-container pt-8 md:pt-14 pb-0">
      <div className="flex items-center justify-between pb-3" style={{ borderBottom: "2px solid var(--border)" }}>
          <h2 className="text-display-lg font-bold tracking-tight uppercase"
            style={{ color: "var(--text-primary)" }}>
          Latest News
        </h2>
        <Link href="/articles"
          className="text-xs font-bold tracking-wide uppercase hover:opacity-70 transition-opacity"
          style={{ color: "var(--accent)" }}>
          All News →
        </Link>
      </div>

      {categories.map((cat, i) => (
        <CategoryBlock key={cat.id} category={cat} index={i}
          categoryArticles={categoryArticles} categoryVideos={categoryVideos} marketQuotes={marketQuotes} />
      ))}
    </section>
  )
}
