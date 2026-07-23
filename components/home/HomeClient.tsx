"use client"

import dynamic from "next/dynamic"
import BreakingBar from "@/components/home/BreakingBar"
import Hero from "@/components/home/Hero"
import CategorySections from "@/components/home/CategorySections"
import CategoryTabs from "@/components/home/CategoryTabs"
import ShortStoriesPreview from "@/components/home/ShortStoriesPreview"
import type { HomeData } from "@/lib/types"

const DailyAISummary = dynamic(() => import("@/components/home/DailyAISummary"), {
  loading: () => <div className="page-container py-4"><div className="skeleton h-40 rounded-xl" /></div>,
})

export default function HomeClient({ data }: { data: HomeData }) {
  return (
    <>
      <BreakingBar articles={data.breaking ?? []} />
      <Hero articles={data.hero ?? []} />
      <ShortStoriesPreview />
      <CategorySections
        categories={data.categories ?? []}
        categoryArticles={data.categoryArticles ?? {}}
        marketQuotes={data.marketQuotes ?? []}
      />
      <CategoryTabs categoryArticles={data.categoryArticles ?? {}} categories={data.categories ?? []} />
      <DailyAISummary articles={data.hero ?? []} />
    </>
  )
}
