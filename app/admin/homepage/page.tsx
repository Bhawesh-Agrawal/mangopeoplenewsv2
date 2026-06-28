"use client"

import { useState, useEffect, useCallback } from "react"
import { Layout } from "lucide-react"
import HeroEditor from "@/components/admin/homepage/HeroEditor"
import CategoryEditor from "@/components/admin/homepage/CategoryEditor"
import HomepagePreview from "@/components/admin/homepage/HomepagePreview"
import SearchModal from "@/components/admin/homepage/SearchModal"
import {
  getHeroPins, addHeroPin, getCategoryPins, addCategoryPin,
  type HeroPin, type CategoryPin, type SearchArticle,
} from "@/lib/api/adminHome"
import type { Category } from "@/lib/types"

export default function AdminHomepageEditor() {
  const [activeTab, setActiveTab] = useState<"hero" | "category">("hero")
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchMode, setSearchMode] = useState<"hero" | "category">("hero")
  const [searchCatId, setSearchCatId] = useState<string | undefined>()
  const [previewOpen, setPreviewOpen] = useState(true)

  const [heroPins, setHeroPins] = useState<HeroPin[]>([])
  const [categoryPins, setCategoryPins] = useState<CategoryPin[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message })
    setTimeout(() => setNotice(null), 4000)
  }

  const loadData = useCallback(async () => {
    try {
      const [heroRes, catPinRes, catRes] = await Promise.all([
        getHeroPins(),
        getCategoryPins(),
        fetch("/api/backend/categories").then(r => r.json()),
      ])
      setHeroPins(heroRes.data as HeroPin[])
      setCategoryPins(catPinRes.data as CategoryPin[])
      setCategories(catRes?.data ?? [])
    } catch { /* non-critical */ }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const handleHeroAddArticle = () => {
    setSearchMode("hero")
    setSearchCatId(undefined)
    setSearchOpen(true)
  }

  const handleCategoryAddArticle = (categoryId: string) => {
    setSearchMode("category")
    setSearchCatId(categoryId)
    setSearchOpen(true)
  }

  const handleSearchSelect = async (article: SearchArticle) => {
    setSearchOpen(false)

    if (searchMode === "hero") {
      try {
        const res = await addHeroPin(article.id, heroPins.length)
        if (heroPins.some(p => p.article_id === article.id)) {
          showNotice("success", "Article already pinned \u2014 position updated")
        } else {
          const newPin: HeroPin = {
            id: (res as any)?.data?.id ?? `tmp-${Date.now()}`,
            article_id: article.id, position: heroPins.length,
            pinned_at: new Date().toISOString(), title: article.title, slug: article.slug,
            cover_image: article.cover_image, excerpt: article.excerpt,
            published_at: article.published_at ?? "", category_name: article.category_name,
            category_slug: article.category_slug, category_color: article.category_color,
          }
          setHeroPins(prev => [...prev, newPin])
          showNotice("success", "Article pinned to hero")
        }
      } catch {
        showNotice("error", "Failed to pin article")
      }
    } else {
      if (!searchCatId) return
      try {
        const res = await addCategoryPin(article.id, searchCatId)
        const newPin: CategoryPin = {
          id: (res as any)?.data?.id ?? `tmp-${Date.now()}`,
          position: 0, pinned_at: new Date().toISOString(),
          category_id: searchCatId,
          category_name: categories.find(c => c.id === searchCatId)?.name ?? "",
          category_slug: categories.find(c => c.id === searchCatId)?.slug ?? "",
          category_color: categories.find(c => c.id === searchCatId)?.color ?? "#888",
          article_id: article.id, title: article.title, slug: article.slug,
          cover_image: article.cover_image, excerpt: article.excerpt,
          published_at: article.published_at ?? "",
        }
        setCategoryPins(prev => [...prev, newPin])
        showNotice("success", "Article pinned to category")
      } catch {
        showNotice("error", "Failed to pin article to category")
      }
    }
  }

  return (
    <div style={{ color: "var(--text-primary)" }}>
      {notice && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm"
          style={{
            background: notice.type === "success" ? "rgba(22,163,74,0.08)" : "rgba(185,28,28,0.07)",
            border: notice.type === "success" ? "1px solid rgba(22,163,74,0.2)" : "1px solid rgba(185,28,28,0.12)",
            color: notice.type === "success" ? "#16a34a" : "var(--breaking)",
          }}>
          {notice.message}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Layout size={22} style={{ color: "var(--accent)" }} />
          Homepage Editor
        </h1>
        <button
          onClick={() => setPreviewOpen(v => !v)}
          className="md:hidden px-3 py-2 rounded-xl text-xs font-semibold transition-colors"
          style={{
            background: previewOpen ? "var(--accent)" : "var(--bg-subtle)",
            color: previewOpen ? "#fff" : "var(--text-secondary)",
            border: "1px solid var(--border)",
          }}
        >
          {previewOpen ? "Hide Preview" : "Show Preview"}
        </button>
      </div>

      <div className="flex gap-1 mb-5">
        {(["hero", "category"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: activeTab === tab ? "var(--accent)" : "var(--bg-subtle)",
              color: activeTab === tab ? "#fff" : "var(--text-secondary)",
            }}>
            {tab === "hero" ? "Hero Lineup" : "Category Sections"}
          </button>
        ))}
      </div>

      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          <div className="rounded-2xl p-5" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            {activeTab === "hero" ? (
              <HeroEditor
                heroPins={heroPins}
                onPinsChange={setHeroPins}
                onAddArticle={handleHeroAddArticle}
              />
            ) : (
              <CategoryEditor
                categories={categories}
                categoryPins={categoryPins}
                onPinsChange={setCategoryPins}
                onCategoriesReorder={setCategories}
                onAddArticle={handleCategoryAddArticle}
              />
            )}
          </div>
        </div>

        <div className={`hidden md:block w-[300px] flex-shrink-0 ${previewOpen ? "" : "hidden"}`}>
          <div className="sticky top-24">
            <HomepagePreview
              heroPins={heroPins}
              categories={categories}
              categoryPins={categoryPins}
              activeTab={activeTab}
            />
          </div>
        </div>
      </div>

      {previewOpen && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 p-4" style={{ background: "var(--bg)", borderTop: "1px solid var(--border)" }}>
          <div className="max-h-[40vh] overflow-y-auto rounded-2xl" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            <HomepagePreview
              heroPins={heroPins}
              categories={categories}
              categoryPins={categoryPins}
              activeTab={activeTab}
            />
          </div>
        </div>
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSearchSelect}
      />
    </div>
  )
}
