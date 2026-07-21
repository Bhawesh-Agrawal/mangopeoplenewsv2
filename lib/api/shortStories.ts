import type { ApiResponse } from "@/lib/types"
import type { ShortStory, ShortStoryListResponse, ShortStorySingleResponse, ShortStoryAdminStatus } from "@/types/shortStory"

async function apiFetch<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/backend${input}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })
  return res.json()
}

export function submitShortStory(
  sourceUrl: string,
): Promise<ShortStorySingleResponse> {
  return apiFetch("/admin/short-stories", {
    method: "POST",
    body: JSON.stringify({ source_url: sourceUrl }),
  })
}

export function listShortStories(params: {
  status?: ShortStoryAdminStatus
  page?: number
  limit?: number
} = {}): Promise<ShortStoryListResponse> {
  const { status = "pending_review", page = 1, limit = 20 } = params
  return apiFetch(
    `/admin/short-stories?status=${status}&page=${page}&limit=${limit}`,
  )
}

export function reviewShortStory(
  id: string,
  adminStatus: "approved" | "rejected",
  adminNotes?: string,
): Promise<ShortStorySingleResponse> {
  return apiFetch(`/admin/short-stories/${id}/review`, {
    method: "PATCH",
    body: JSON.stringify({
      admin_status: adminStatus,
      ...(adminNotes ? { admin_notes: adminNotes } : {}),
    }),
  })
}

export function retryShortStory(
  id: string,
): Promise<ShortStorySingleResponse> {
  return apiFetch(`/admin/short-stories/${id}/retry`, {
    method: "POST",
  })
}

export function updateShortStory(
  id: string,
  patch: Partial<Pick<ShortStory, "title" | "short_story_content" | "hero_image_url">>,
): Promise<ShortStorySingleResponse> {
  return apiFetch(`/admin/short-stories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  })
}

export function deleteShortStory(
  id: string,
): Promise<ApiResponse<null>> {
  return apiFetch(`/admin/short-stories/${id}`, {
    method: "DELETE",
  })
}
