"use client"

import BreakingBar from "@/components/home/BreakingBar"
import Hero from "@/components/home/Hero"
import TopStories from "@/components/home/TopStories"
import CategorySections from "@/components/home/CategorySections"
import CategoryTabs from "@/components/home/CategoryTabs"
import DailyAISummary from "@/components/home/DailyAISummary"
import MarketWidget from "@/components/home/MarketWidgets"
import NewsletterStrip from "@/components/home/NewsletterStrip"
import { useHomeData } from "@/hooks/useHomeData"

function HomePageSkeleton() {
  return (
    <div className="page-container py-16 space-y-8">
      <div className="skeleton h-10 w-48 rounded" />
      <div className="skeleton h-72 rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="skeleton h-64 rounded-3xl" />
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  const { data, loading, error } = useHomeData()

  if (loading && !data) return <HomePageSkeleton />

  if (!data && error) {
    return (
      <div className="page-container py-16 text-center">
        <p className="text-lg font-semibold">Unable to load homepage content.</p>
        <p className="text-sm text-muted">Please refresh the page or try again later.</p>
      </div>
    )
  }

  return (
    <>
      <BreakingBar articles={data?.breaking ?? []} />
      <Hero articles={data?.hero ?? []} />
      <TopStories />
      <CategorySections
        categories={data?.categories ?? []}
        categoryArticles={data?.categoryArticles ?? {}}
        marketQuotes={data?.marketQuotes ?? []}
      />
      <CategoryTabs />
      <DailyAISummary />
      <MarketWidget />
      <NewsletterStrip />
    </>
  )
}
