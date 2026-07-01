"use client"

import { memo, useState, useEffect, useMemo, Fragment, type ReactNode } from "react"
import Link from "next/link"
import { Clock, ArrowRight } from "lucide-react"
import { useCategories } from "@/lib/categories/CategoriesProvider"
import { timeAgo } from "@/lib/utils"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"
import type { Article, Category } from "@/lib/types"

const CategoryArticleCard = memo(function CategoryArticleCard({ article }: { article: Article }) {
  return (
    <Link href={`/article/${article.slug}`}
      className="group cat-article-card flex flex-col"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-muted)",
        borderRadius: "12px",
        overflow: "hidden",
        transition: "all 0.2s ease",
      }}
    >
      {article.cover_image && (
        <ArticleCoverImage
          src={article.cover_image}
          alt={article.title}
          crop={article.cover_crop ?? null}
          cloudW={640}
          cloudH={360}
        />
      )}

      <div className="flex flex-col flex-1 p-3.5">
        <span className="cat-label block mb-2" style={{ color: article.category_color }}>
          {article.category_name}
        </span>
        <h3 className="font-display font-bold text-base leading-tight tracking-tight line-clamp-2 flex-1 transition-colors duration-150 group-hover:text-[var(--accent)]"
          style={{ color: "var(--text-primary)" }}>
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="text-xs leading-relaxed mt-2 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center gap-2 mt-3 text-[11px]" style={{ color: "var(--text-muted)" }}>
          <span className="font-semibold truncate flex-1" style={{ color: "var(--text-secondary)" }}>
            {article.author_name}
          </span>
          <span className="flex items-center gap-1 flex-shrink-0"><Clock size={10} />{timeAgo(article.published_at)}</span>
          <span className="flex-shrink-0">· {article.reading_time}m</span>
        </div>
      </div>
    </Link>
  )
})

function CardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border-muted)", borderRadius: "12px" }}>
      <div className="skeleton w-full" style={{ aspectRatio: "16/9" }} />
      <div className="p-3.5 space-y-2">
        <div className="skeleton h-2.5 w-16 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton h-3 w-full rounded mt-2" />
        <div className="skeleton h-3 w-3/4 rounded" />
        <div className="flex gap-2 mt-3">
          <div className="skeleton h-2.5 w-20 rounded" />
          <div className="skeleton h-2.5 w-12 rounded ml-auto" />
        </div>
      </div>
    </div>
  )
}

const TabContent = memo(function TabContent({ category, articles, loading, renderAd }: { category: Category; articles: Article[]; loading: boolean; renderAd?: () => ReactNode }) {
  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        {loading
          ? Array(6).fill(null).map((_, i) => <CardSkeleton key={i} />)
          : articles.map((article, i) => (
            <Fragment key={article.id}>
              <CategoryArticleCard article={article} />
              {(i + 1) % 6 === 0 && i + 1 < articles.length && renderAd && (
                <div className="col-span-full my-4">
                  {renderAd()}
                </div>
              )}
            </Fragment>
          ))
        }
      </div>

      {!loading && articles.length > 0 && (
        <div className="flex justify-center mt-6">
          <Link href={`/category/${category.slug}`}
            className="cat-more-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold tracking-wide uppercase transition-all duration-200 active:scale-95 btn-ghost"
            style={{ borderColor: category.color, color: category.color }}
          >
            More {category.name} News <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  )
})

export default memo(function CategoryTabs({ categoryArticles, categories: initialCategories, renderAd }: { categoryArticles: Record<string, Article[]>; categories?: Category[]; renderAd?: () => ReactNode }) {
  const { categories: ctxCategories, loading } = useCategories()
  const categories = initialCategories?.length ? initialCategories : ctxCategories
  const [activeSlug, setActiveSlug] = useState<string>("")

  useEffect(() => {
    if (categories.length > 0 && !activeSlug) {
      setActiveSlug(categories[0].slug)
    }
  }, [categories])

  const activeCategory = categories.find(c => c.slug === activeSlug)
  const activeArticles = useMemo(() =>
    activeCategory ? (categoryArticles[activeCategory.slug] ?? []) : [],
    [activeCategory, categoryArticles]
  )

  return (
    <section className="page-container py-8 md:py-14">
      <div className="flex items-center justify-between mb-5 pb-3" style={{ borderBottom: "2px solid var(--border)" }}>
        <h2 className="font-display font-bold tracking-tight uppercase"
          style={{ fontSize: "clamp(28px, 5vw, 42px)", color: "var(--text-primary)" }}>
          Browse by Topic
        </h2>
        <Link href="/articles"
          className="text-xs font-bold tracking-wide uppercase hover:opacity-70 transition-opacity hidden sm:block"
          style={{ color: "var(--accent)" }}>
          All Articles →
        </Link>
      </div>

      {loading ? (
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1 mb-5">
          {Array(6).fill(null).map((_, i) => (
            <div key={i} className="skeleton flex-shrink-0 rounded-full"
              style={{ width: `${70 + i * 15}px`, height: "36px" }} />
          ))}
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1 mb-5">
          {categories.map(cat => {
            const isActive = cat.slug === activeSlug
            return (
              <button key={cat.id} onClick={() => setActiveSlug(cat.slug)}
                className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold tracking-wide uppercase transition-all duration-200 active:scale-95"
                style={{
                  background: isActive ? cat.color : "var(--bg-subtle)",
                  color: isActive ? "#fff" : "var(--text-secondary)",
                  border: `1.5px solid ${isActive ? cat.color : "var(--border)"}`,
                }}>
                {cat.name}
                {cat.article_count > 0 && <span className="ml-1.5 opacity-70 font-normal">{cat.article_count}</span>}
              </button>
            )
          })}
        </div>
      )}

      {activeCategory && <TabContent key={activeCategory.slug} category={activeCategory} articles={activeArticles} loading={false} renderAd={renderAd} />}
    </section>
  )
})
