"use client"

import dynamic from "next/dynamic"
import BreakingBar from "@/components/home/BreakingBar"
import Hero from "@/components/home/Hero"
import TopStories from "@/components/home/TopStories"
import CategorySections from "@/components/home/CategorySections"
import CategoryTabs from "@/components/home/CategoryTabs"
import type { HomeData } from "@/lib/types"

const DailyAISummary = dynamic(() => import("@/components/home/DailyAISummary"), {
  loading: () => <div className="page-container py-4"><div className="skeleton h-40 rounded-xl" /></div>,
})
const AdsterraNative = dynamic(() => import("@/components/ads/AdsterraNative"), { ssr: false })
const AdsterraBanner = dynamic(() => import("@/components/ads/AdsterraBanner"), { ssr: false })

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
      <AdsterraNative />
      <CategoryTabs categoryArticles={data.categoryArticles ?? {}} categories={data.categories ?? []} />
      <AdsterraBanner
        adKey="8d055c53f1c74b83fa3b87dec958f87b"
        width={320}
        height={50}
        className="flex justify-center sm:hidden"
      />
      <DailyAISummary articles={data.hero ?? []} />
    </>
  )
}
