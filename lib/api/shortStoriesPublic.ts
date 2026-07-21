export interface PublicShortStory {
  id: string
  title: string
  author: string | null
  short_story_content: string | null
  hero_image_url: string | null
  source_domain: string
  created_at: string
}

export interface PublicShortStoriesResponse {
  success: boolean
  data: PublicShortStory[]
  total: number
  pagination: {
    page: number
    limit: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

export async function getPublicShortStories(
  page = 1,
  limit = 10,
  options?: { days?: number; exclude?: string[] },
): Promise<PublicShortStoriesResponse> {
  const params = new URLSearchParams()
  params.set("page", String(page))
  params.set("limit", String(limit))
  if (options?.days) params.set("days", String(options.days))
  if (options?.exclude && options.exclude.length > 0) {
    params.set("exclude", options.exclude.join(","))
  }
  const url = `/api/backend/short-stories?${params.toString()}`
  console.log("[ShortStories] Fetching:", url)
  const res = await fetch(url)
  console.log("[ShortStories] Response status:", res.status, res.ok)
  if (!res.ok) {
    const text = await res.text().catch(() => "unreadable")
    console.error("[ShortStories] Non-OK response:", res.status, text)
    throw new Error(`Short stories API returned ${res.status}: ${text}`)
  }
  const json = await res.json()
  console.log("[ShortStories] Response body:", JSON.stringify(json).slice(0, 500))
  return json
}
