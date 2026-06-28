import type { CoverCrop } from "@/lib/types"

export interface HeroPin {
  id: string
  position: number
  pinned_at: string
  article_id: string
  title: string
  slug: string
  cover_image: string | null
  cover_crop?: CoverCrop | null
  excerpt: string
  published_at: string
  category_name: string
  category_slug: string
  category_color: string
}

export interface CategoryPin {
  id: string
  position: number
  pinned_at: string
  category_id: string
  category_name: string
  category_slug: string
  category_color: string
  article_id: string
  title: string
  slug: string
  cover_image: string | null
  cover_crop?: CoverCrop | null
  excerpt: string
  published_at: string
}

export interface SearchArticle {
  id: string
  title: string
  slug: string
  cover_image: string | null
  cover_crop?: CoverCrop | null
  excerpt: string
  published_at: string | null
  category_name: string
  category_slug: string
  category_color: string
}

async function apiFetch(input: string, init?: RequestInit) {
  const res = await fetch(`/api/backend${input}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })
  return res.json()
}

export function getHeroPins() {
  return apiFetch("/admin/home/hero-pins") as Promise<{ success: boolean; data: HeroPin[] }>
}

export function addHeroPin(articleId: string, position?: number) {
  return apiFetch("/admin/home/hero-pins", {
    method: "POST",
    body: JSON.stringify({ article_id: articleId, position }),
  })
}

export function reorderHeroPins(pins: { id: string; position: number }[]) {
  return apiFetch("/admin/home/hero-pins", {
    method: "PUT",
    body: JSON.stringify({ pins }),
  })
}

export function removeHeroPin(pinId: string) {
  return apiFetch(`/admin/home/hero-pins/${pinId}`, { method: "DELETE" })
}

export function getCategoryPins() {
  return apiFetch("/admin/home/category-pins") as Promise<{ success: boolean; data: CategoryPin[] }>
}

export function addCategoryPin(articleId: string, categoryId: string) {
  return apiFetch("/admin/home/category-pins", {
    method: "POST",
    body: JSON.stringify({ article_id: articleId, category_id: categoryId }),
  })
}

export function removeCategoryPin(pinId: string) {
  return apiFetch(`/admin/home/category-pins/${pinId}`, { method: "DELETE" })
}

export function reorderCategories(categories: { id: string; sort_order: number }[]) {
  return apiFetch("/admin/home/category-order", {
    method: "PUT",
    body: JSON.stringify({ categories }),
  })
}

export function searchArticles(q: string) {
  return apiFetch(`/admin/articles/search?q=${encodeURIComponent(q)}`) as Promise<{
    success: boolean
    data: SearchArticle[]
  }>
}
