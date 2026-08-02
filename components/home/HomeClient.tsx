"use client"

import BreakingBar from "@/components/home/BreakingBar"
import Hero from "@/components/home/Hero"
import CategorySections from "@/components/home/CategorySections"
import CategoryTabs from "@/components/home/CategoryTabs"
import ShortStoriesPreview from "@/components/home/ShortStoriesPreview"
import type { HomeData } from "@/lib/types"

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
    </>
  )
}
