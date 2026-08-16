import { getFingerprint } from "./articles"

export interface FeedbackQuestion {
  id: string
  question: string
  type: "single" | "rating" | "multi"
  options: string[]
}

export interface FeedbackStatus {
  submitted: boolean
  cooldown: boolean
  retryAfterHours?: number
}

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

export function getFeedbackQuestion(): Promise<{ success: boolean; data: FeedbackQuestion }> {
  const fingerprint = getFingerprint()
  return apiFetch(`/admin/v3/feedback/question?fingerprint=${encodeURIComponent(fingerprint)}`)
}

export function getFeedbackStatus(): Promise<{ success: boolean; data: FeedbackStatus }> {
  const fingerprint = getFingerprint()
  return apiFetch(`/admin/v3/feedback/status?fingerprint=${encodeURIComponent(fingerprint)}`)
}

export function submitFeedback(data: {
  article_id: string
  question_id: string
  answer: string
  rating?: number
  reading_time_seconds: number
  scroll_depth: number
}): Promise<{ success: boolean; message?: string; duplicate?: boolean; cooldown?: boolean }> {
  const fingerprint = getFingerprint()
  return apiFetch("/admin/v3/feedback", {
    method: "POST",
    body: JSON.stringify({ ...data, fingerprint }),
  })
}
