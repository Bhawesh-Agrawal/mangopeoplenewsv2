import type { Metadata } from "next"
import { apiFetch } from "@/lib/api/server"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"
import type { Category } from "@/lib/types"

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const { slug } = await params
  try {
    const res = await apiFetch<Category[]>(`/categories`, { revalidate: 600 })
    if (!res.success || !res.data) return { title: "Category Not Found" }
    const categories = Array.isArray(res.data) ? res.data : [res.data]
    const category = categories.find(c => c.slug === slug)
    if (!category) return { title: "Category Not Found" }
    const name = category.name
    const description = category.description || `Latest ${name} news, articles and updates on Mango People News.`
    const siteUrl = getSiteUrl()

    return {
      title: `${name} News`,
      description,
      openGraph: {
        title: `${name} News — Mango People News`,
        description,
        url: `${siteUrl}/category/${slug}`,
      },
      twitter: {
        card: "summary_large_image",
        title: `${name} News — Mango People News`,
        description,
      },
      alternates: {
        canonical: `/category/${slug}`,
        languages: buildHreflang(`/category/${slug}`, siteUrl),
      },
    }
  } catch {
    return { title: "Category Not Found" }
  }
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
