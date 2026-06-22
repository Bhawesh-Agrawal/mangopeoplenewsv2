import Link from "next/link"
import { apiFetch } from "@/lib/api/server"
import type { Article, Category, PaginatedResponse } from "@/lib/types"
import CategoryClient from "@/components/category/CategoryClient"

export const revalidate = 60

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params

  // Fetch category details
  const catRes = await apiFetch<Category>(`/categories/${slug}`, { revalidate })
  const category = catRes.success && catRes.data ? catRes.data : null

  if (!category) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center"
        style={{ background: "var(--bg)" }}>
        <p className="text-5xl">📂</p>
        <h1 className="font-display font-black text-display-xl" style={{ color: "var(--text-primary)" }}>
          Section not found
        </h1>
        <Link href="/" className="btn-accent mt-2">Back to homepage</Link>
      </div>
    )
  }

  // Fetch initial batch of articles
  const articlesRes = (await apiFetch<any>(`/articles?category=${slug}&limit=20&page=1`, { revalidate })) as unknown as PaginatedResponse<Article>
  const initialArticles = articlesRes.success && articlesRes.data ? articlesRes.data : []
  const initialHasMore = articlesRes.success && articlesRes.pagination?.hasNextPage ? articlesRes.pagination.hasNextPage : false

  return (
    <CategoryClient
      slug={slug}
      category={category}
      initialArticles={initialArticles}
      initialHasMore={initialHasMore}
    />
  )
}
