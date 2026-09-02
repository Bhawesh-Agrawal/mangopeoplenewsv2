import type { Article, VideoArticle, PaginatedResponse, ApiResponse, ReviewArticle } from "@/lib/types"

const FP_KEY = "mpn_fp"

function hashString(str: string): string {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i)
    hash = hash >>> 0
  }
  return hash.toString(36)
}

function generateFingerprint(): string {
  const signals = [
    navigator.userAgent,
    navigator.language,
    screen.width,
    screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency ?? "",
  ].join("|")
  const random = Math.random().toString(36).slice(2, 10)
  return `${hashString(signals)}-${random}`
}

export function getFingerprint(): string {
  try {
    const stored = localStorage.getItem(FP_KEY)
    if (stored) return stored
    const fp = generateFingerprint()
    localStorage.setItem(FP_KEY, fp)
    return fp
  } catch {
    return generateFingerprint()
  }
}

export interface Comment {
  id: string
  body: string
  author_name: string
  author_avatar?: string
  created_at: string
  is_pinned: boolean
  parent_id?: string
  replies?: Comment[]
}

async function apiFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`/api/backend${input}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })

  if (res.status === 401 && !input.includes("/auth/")) {
    window.dispatchEvent(new CustomEvent("auth:session-expired"))
  }

  return res.json()
}

export function getArticles(params?: {
  page?: number
  limit?: number
  category?: string
  search?: string
  featured?: boolean
}): Promise<PaginatedResponse<Article>> {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set("page", String(params.page))
  if (params?.limit) searchParams.set("limit", String(params.limit))
  if (params?.category) searchParams.set("category", params.category)
  if (params?.search) searchParams.set("search", params.search)
  if (params?.featured) searchParams.set("featured", "true")
  const qs = searchParams.toString()
  return apiFetch(`/articles${qs ? `?${qs}` : ""}`)
}

export function getArticle(slug: string): Promise<ApiResponse<Article>> {
  return apiFetch(`/articles/${slug}`)
}

export function getTrending(limit = 6): Promise<PaginatedResponse<Article>> {
  return apiFetch(`/articles/trending?limit=${limit}`)
}

export function getCategoryTopPicks(
  categorySlug: string,
  limit = 6,
): Promise<PaginatedResponse<Article>> {
  return apiFetch(`/articles/category/${categorySlug}/top-picks?limit=${limit}`)
}

export function getRelatedArticles(
  articleId: string,
): Promise<ApiResponse<Article[]>> {
  return apiFetch(`/articles/${articleId}/related`)
}

export function toggleLike(
  articleId: string,
): Promise<ApiResponse<{ liked: boolean; like_count: number }>> {
  const fingerprint = getFingerprint()
  return apiFetch(`/articles/${articleId}/like`, {
    method: "POST",
    body: JSON.stringify({ fingerprint }),
  })
}

export function getLikeStatus(
  articleId: string,
): Promise<ApiResponse<{ liked: boolean; like_count: number }>> {
  const fingerprint = getFingerprint()
  return apiFetch(`/articles/${articleId}/like?fingerprint=${encodeURIComponent(fingerprint)}`)
}

export function trackView(articleId: string): void {
  const referrer = document.referrer || null
  navigator.sendBeacon(
    `/api/backend/articles/${articleId}/view`,
    JSON.stringify({ referrer }),
  )
}

export function getComments(
  articleId: string,
): Promise<ApiResponse<Comment[]>> {
  return apiFetch(`/comments/article/${articleId}`)
}

export function postComment(
  articleId: string,
  body: string,
  parentId?: string,
): Promise<ApiResponse<Comment>> {
  return apiFetch("/comments", {
    method: "POST",
    body: JSON.stringify({
      article_id: articleId,
      body,
      ...(parentId ? { parent_id: parentId } : {}),
    }),
  })
}

export function deleteComment(commentId: string): Promise<void> {
  return apiFetch(`/comments/${commentId}`, { method: "DELETE" })
}

export function getReviewQueue(): Promise<ApiResponse<ReviewArticle[]>> {
  return apiFetch("/articles/review")
}

export function reviewAction(
  articleId: string,
  action: "approve" | "request_changes" | "reject",
): Promise<ApiResponse<{ id: string; slug: string; title: string; status: string }>> {
  return apiFetch(`/articles/${articleId}/review-action`, {
    method: "PATCH",
    body: JSON.stringify({ action }),
  })
}

export function getLinkedVideos(
  articleId: string,
): Promise<ApiResponse<VideoArticle[]>> {
  return apiFetch(`/articles/${articleId}/linked-videos`)
}
