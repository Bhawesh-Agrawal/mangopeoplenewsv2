"use client"

import dynamic from "next/dynamic"
import BreakingBar from "@/components/home/BreakingBar"
import Hero from "@/components/home/Hero"
import TopStories from "@/components/home/TopStories"
import type { HomeData } from "@/lib/types"

const CategorySections = dynamic(() => import("@/components/home/CategorySections"), {
  loading: () => <div className="page-container py-4 space-y-6">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-48 rounded-xl" />)}</div>,
})

const CategoryTabs = dynamic(() => import("@/components/home/CategoryTabs"), {
  loading: () => <div className="page-container py-4"><div className="skeleton h-40 rounded-xl" /></div>,
})

const DailyAISummary = dynamic(() => import("@/components/home/DailyAISummary"), {
  loading: () => <div className="page-container py-4"><div className="skeleton h-40 rounded-xl" /></div>,
})

export default function HomeClient({ data }: { data: HomeData }) {
  return (
    <>
      <BreakingBar articles={data.breaking ?? []} />
      <Hero articles={data.hero ?? []} />
      <TopStories articles={data.hero ?? []} />
      <CategorySections
        categories={data.categories ?? []}
        categoryArticles={data.categoryArticles ?? {}}
        marketQuotes={data.marketQuotes ?? []}
      />
      <CategoryTabs categoryArticles={data.categoryArticles ?? {}} />
      <DailyAISummary articles={data.hero ?? []} />
    </>
  )
}
