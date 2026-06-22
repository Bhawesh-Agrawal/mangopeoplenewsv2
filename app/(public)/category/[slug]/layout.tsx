import type { Metadata } from "next"
import { apiFetch } from "@/lib/api/server"
import type { Category } from "@/lib/types"

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const { slug } = await params
  try {
    const res = await apiFetch<Category>(`/categories/${slug}`, { revalidate: 600 })
    if (!res.success || !res.data) return { title: "Category Not Found" }
    const category = res.data
    const name = category.name
    const description = category.description || `Latest ${name} news, articles and updates on Mango People News.`

    return {
      title: `${name} News`,
      description,
      openGraph: {
        title: `${name} News — Mango People News`,
        description,
        url: `https://www.mangopeoplenews.com/category/${slug}`,
      },
      twitter: {
        card: "summary_large_image",
        title: `${name} News — Mango People News`,
        description,
      },
    }
  } catch {
    return { title: "Category Not Found" }
  }
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
