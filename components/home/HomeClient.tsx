"use client"

import BreakingBar from "@/components/home/BreakingBar"
import Hero from "@/components/home/Hero"
import CategorySections from "@/components/home/CategorySections"
import CategoryTabs from "@/components/home/CategoryTabs"
import ShortStoriesPreview from "@/components/home/ShortStoriesPreview"
import LatestVideosPreview from "@/components/home/LatestVideosPreview"
import type { HomeData } from "@/lib/types"

export default function HomeClient({ data }: { data: HomeData }) {
  return (
    <>
      <BreakingBar articles={data.breaking ?? []} />
      <Hero articles={data.hero ?? []} />
      <ShortStoriesPreview />
      <LatestVideosPreview videos={data.recentVideos ?? []} />
      <CategorySections
        categories={data.categories ?? []}
        categoryArticles={data.categoryArticles ?? {}}
        categoryVideos={data.categoryVideos ?? {}}
        marketQuotes={data.marketQuotes ?? []}
      />
      <CategoryTabs categoryArticles={data.categoryArticles ?? {}} categories={data.categories ?? []} />
    </>
  )
}
