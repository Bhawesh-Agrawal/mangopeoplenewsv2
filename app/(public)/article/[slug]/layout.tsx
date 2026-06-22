import type { Metadata } from "next"
import { apiFetch } from "@/lib/api/server"
import type { Article } from "@/lib/types"

const SITE_URL = "https://www.mangopeoplenews.com"

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const { slug } = await params
  try {
    const res = await apiFetch<Article>(`/articles/${slug}`, { revalidate: 300 })
    if (!res.success || !res.data) return { title: "Article Not Found" }
    const article = res.data
    const title = article.meta_title || article.title
    const description = article.meta_description || article.excerpt || ""
    const ogImage = article.cover_image
      ? `${article.cover_image}?w=1200&h=630&fit=crop`
      : "/logo.png"

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${SITE_URL}/article/${slug}`,
        type: "article",
        publishedTime: article.published_at,
        modifiedTime: article.updated_at,
        authors: [article.author_name],
        section: article.category_name,
        images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [ogImage],
      },
    }
  } catch {
    return { title: "Article Not Found" }
  }
}

export default function ArticleLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
