import type { Metadata } from "next"
import Link from "next/link"
import { apiFetch } from "@/lib/api/server"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"
import type { Article, Category, PaginatedResponse } from "@/lib/types"
import CategoryClient from "@/components/category/CategoryClient"

export const revalidate = 60

interface PageProps {
  params: Promise<{ slug: string }>
}

async function getCategoryData(slug: string) {
  const res = await apiFetch<Category[]>(`/categories`, { revalidate })
  if (!res.success || !res.data) return null
  const categories = Array.isArray(res.data) ? res.data : [res.data]
  return categories.find(c => c.slug === slug) ?? null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const category = await getCategoryData(slug)
  if (!category) return { title: "Section Not Found" }

  const siteUrl = getSiteUrl()

  return {
    title: `${category.name} News`,
    description: category.description || `Latest ${category.name} news, analysis, and updates on Mango People News.`,
    alternates: {
      canonical: `/category/${slug}`,
      languages: buildHreflang(`/category/${slug}`, siteUrl),
    },
  }
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params

  const category = await getCategoryData(slug)

  if (!category) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center"
        style={{ background: "var(--bg)" }}>
        <p className="text-5xl">{"📂"}</p>
        <h1 className="font-display font-black text-display-xl" style={{ color: "var(--text-primary)" }}>
          Section not found
        </h1>
        <Link href="/" className="btn-accent mt-2">Back to homepage</Link>
      </div>
    )
  }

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
