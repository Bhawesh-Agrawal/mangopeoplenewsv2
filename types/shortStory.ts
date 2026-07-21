export interface ShortStory {
  id: string
  source_url: string
  source_domain: string
  title: string
  author: string | null
  published_at: string | null
  raw_extracted_text: string | null
  hero_image_url: string | null
  additional_image_urls: string[]
  short_story_content: string | null
  extraction_method_used: string | null
  extraction_status: "pending" | "success" | "partial" | "failed"
  failure_reason: string | null
  ai_model_used: string | null
  admin_status: "pending_review" | "approved" | "rejected"
  admin_notes: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
  updated_at: string
}

export type ShortStoryAdminStatus = "pending_review" | "approved" | "rejected"

export interface ShortStoryListResponse {
  success: boolean
  data: ShortStory[]
  total: number
  pagination: {
    page: number
    limit: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

export interface ShortStorySingleResponse {
  success: boolean
  message?: string
  data: ShortStory
}
