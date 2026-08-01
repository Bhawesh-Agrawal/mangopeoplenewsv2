import type { Metadata } from "next"
import ShortStoriesFeed from "@/components/short-stories/ShortStoriesFeed"
import { apiFetch } from "@/lib/api/server"
import { getSiteUrl } from "@/lib/api/auth-helpers"
import { buildHreflang } from "@/lib/seo"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"

export const metadata: Metadata = {
  title: "Mango Bites — Mango People News",
  description: "Bite-sized news stories, curated daily. Stay informed in under a minute.",
  openGraph: {
    title: "Mango Bites — Mango People News",
    description: "Bite-sized news stories, curated daily.",
    type: "website",
  },
  alternates: (() => {
    const siteUrl = getSiteUrl()
    return {
      canonical: "/mango-bites",
      languages: buildHreflang("/mango-bites", siteUrl),
    }
  })(),
}

export const revalidate = 60

type StoriesTopLevel = {
  total: number
  pagination: {
    page: number
    limit: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

export default async function ShortStoriesPage() {
  let initialStories: PublicShortStory[] = []
  let initialHasMore = false
  let initialError: string | null = null

  try {
    const res = await apiFetch<PublicShortStory[]>("/mango-bites?page=1&limit=10&days=7", { revalidate: 60 })
    console.log("[ShortStories Page] Raw response:", JSON.stringify(res).slice(0, 1000))
    if (res.success && res.data) {
      initialStories = res.data
      const top = res as unknown as StoriesTopLevel
      initialHasMore = top.pagination?.hasNextPage ?? false
      console.log("[ShortStories Page] Loaded stories:", initialStories.length, "hasMore:", initialHasMore)
    } else {
      console.error("[ShortStories Page] API returned success=false:", JSON.stringify(res).slice(0, 500))
      initialError = "Failed to load stories"
    }
  } catch (e) {
    console.error("[ShortStories Page] Fetch error:", e)
    initialError = e instanceof Error ? e.message : "Failed to load stories"
  }

  return (
    <ShortStoriesFeed
      initialStories={initialStories}
      initialHasMore={initialHasMore}
      initialError={initialError}
    />
  )
}
