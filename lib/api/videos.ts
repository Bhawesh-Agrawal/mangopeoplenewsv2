import type { VideoArticle, PaginatedResponse, ApiResponse, ReviewArticle } from "@/lib/types"
import { getFingerprint } from "./articles"
import type { Comment } from "./articles"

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

export function getVideoArticles(params?: {
  page?: number
  limit?: number
  category?: string
  search?: string
  status?: string
  date_range?: string
}): Promise<PaginatedResponse<VideoArticle>> {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set("page", String(params.page))
  if (params?.limit) searchParams.set("limit", String(params.limit))
  if (params?.category) searchParams.set("category", params.category)
  if (params?.search) searchParams.set("search", params.search)
  if (params?.status) searchParams.set("status", params.status)
  if (params?.date_range) searchParams.set("date_range", params.date_range)
  const qs = searchParams.toString()
  return apiFetch(`/videos${qs ? `?${qs}` : ""}`)
}

export function getVideoArticle(slug: string): Promise<ApiResponse<VideoArticle>> {
  return apiFetch(`/videos/${slug}`)
}

export function getTrendingVideos(limit = 6): Promise<PaginatedResponse<VideoArticle>> {
  return apiFetch(`/videos/trending?limit=${limit}`)
}

export function getRelatedVideos(videoId: string): Promise<ApiResponse<VideoArticle[]>> {
  return apiFetch(`/videos/${videoId}/related`)
}

export function toggleVideoLike(
  videoId: string,
): Promise<ApiResponse<{ liked: boolean; like_count: number }>> {
  const fingerprint = getFingerprint()
  return apiFetch(`/videos/${videoId}/like`, {
    method: "POST",
    body: JSON.stringify({ fingerprint }),
  })
}

export function getVideoLikeStatus(
  videoId: string,
): Promise<ApiResponse<{ liked: boolean; like_count: number }>> {
  const fingerprint = getFingerprint()
  return apiFetch(`/videos/${videoId}/like?fingerprint=${encodeURIComponent(fingerprint)}`)
}

export function trackVideoView(videoId: string): void {
  const referrer = document.referrer || null
  navigator.sendBeacon(
    `/api/backend/videos/${videoId}/view`,
    JSON.stringify({ referrer }),
  )
}

export function getVideoComments(
  videoId: string,
): Promise<ApiResponse<Comment[]>> {
  return apiFetch(`/comments/video/${videoId}`)
}

export function postVideoComment(
  videoId: string,
  body: string,
  parentId?: string,
): Promise<ApiResponse<Comment>> {
  return apiFetch("/comments", {
    method: "POST",
    body: JSON.stringify({
      video_article_id: videoId,
      body,
      ...(parentId ? { parent_id: parentId } : {}),
    }),
  })
}

export function deleteVideoComment(commentId: string): Promise<void> {
  return apiFetch(`/comments/${commentId}`, { method: "DELETE" })
}

export function createVideoArticle(data: {
  title: string
  body: string
  category_id: string
  video_type: "uploaded" | "embedded"
  video_url: string
  video_public_id?: string
  video_provider?: string
  video_duration?: number
  cover_image?: string
  status?: string
  tag_ids?: string[]
  scheduled_at?: string
  linked_article_id?: string | null
}): Promise<ApiResponse<VideoArticle>> {
  return apiFetch("/videos", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export function updateVideoArticle(
  id: string,
  data: Partial<{
    title: string
    body: string
    category_id: string
    video_type: "uploaded" | "embedded"
    video_url: string
    video_public_id?: string
    video_provider?: string
    video_duration?: number
    cover_image?: string
    status: string
    tag_ids: string[]
    scheduled_at: string
    linked_article_id: string | null
  }>,
): Promise<ApiResponse<VideoArticle>> {
  return apiFetch(`/videos/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export function deleteVideoArticle(id: string): Promise<void> {
  return apiFetch(`/videos/${id}`, { method: "DELETE" })
}

export function updateVideoSortOrder(
  id: string,
  sort_order: number,
): Promise<ApiResponse<VideoArticle>> {
  return apiFetch(`/videos/${id}`, {
    method: "PUT",
    body: JSON.stringify({ sort_order }),
  })
}

export function uploadVideoFile(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<ApiResponse<{ url: string; public_id: string; duration: number; bytes: number; format: string }>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/backend/uploads/video")

    const mpnToken = document.cookie
      .split("; ")
      .find((c) => c.startsWith("mpn_token="))
      ?.split("=")[1]
    if (mpnToken) {
      xhr.setRequestHeader("Authorization", `Bearer ${mpnToken}`)
    }

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    })

    xhr.addEventListener("load", () => {
      try {
        const json = JSON.parse(xhr.responseText)
        resolve(json)
      } catch {
        reject(new Error("Invalid response from upload"))
      }
    })

    xhr.addEventListener("error", () => reject(new Error("Upload failed")))
    xhr.addEventListener("abort", () => reject(new Error("Upload aborted")))

    const form = new FormData()
    form.append("video", file)
    xhr.send(form)
  })
}

export function uploadThumbnailFile(
  file: File,
): Promise<ApiResponse<{ url: string; public_id: string }>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/backend/uploads/cover")

    const mpnToken = document.cookie
      .split("; ")
      .find((c) => c.startsWith("mpn_token="))
      ?.split("=")[1]
    if (mpnToken) {
      xhr.setRequestHeader("Authorization", `Bearer ${mpnToken}`)
    }

    xhr.addEventListener("load", () => {
      try {
        const json = JSON.parse(xhr.responseText)
        resolve(json)
      } catch {
        reject(new Error("Invalid response from upload"))
      }
    })

    xhr.addEventListener("error", () => reject(new Error("Upload failed")))

    const form = new FormData()
    form.append("cover", file)
    xhr.send(form)
  })
}

export function getVideoReviewQueue(): Promise<ApiResponse<ReviewArticle[]>> {
  return apiFetch("/videos/review")
}

export function videoReviewAction(
  videoId: string,
  action: "approve" | "request_changes" | "reject",
): Promise<ApiResponse<{ id: string; slug: string; title: string; status: string }>> {
  return apiFetch(`/videos/${videoId}/review-action`, {
    method: "PATCH",
    body: JSON.stringify({ action }),
  })
}
