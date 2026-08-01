import type { ApiResponse, User } from "@/lib/types"

export interface DashboardStats {
  articles: {
    total: number
    published: number
    drafts: number
    total_views: number
    total_likes: number
    total_comments: number
  }
  users: {
    total: number
    new_this_month: number
  }
  pendingComments: number
  viewsTrend: { date: string; views: number }[]
  topArticles: { id: string; title: string; slug: string; view_count: number; like_count: number; comment_count: number; author_name: string; category_name: string; published_at: string | null }[]
  categoryStats: { name: string; slug: string; color: string; article_count: number; total_views: number; total_likes: number }[]
  recentActivity: { type: string; title: string; description: string; timestamp: string; article_id?: string }[]
}
export interface AdminArticle {
  id: string
  title: string
  slug: string
  author_name: string
  category_name: string
  category_color: string
  status: string
  view_count: number
  like_count: number
  comment_count: number
  published_at: string | null
  created_at: string
  is_breaking: boolean
  is_featured: boolean
}
export interface ArticleAnalytics {
  article_id: string
  title: string
  view_count: number
  like_count: number
  comment_count: number
  views_today: number
  views_week: number
  views_month: number
  top_referrers: { source: string; views: number }[]
  views_by_day: { date: string; views: number }[]
}
export interface AdminUser {
  id: string
  email: string
  full_name: string
  role: string
  status: string
  created_at: string
  last_login_at: string | null
  login_count: number
  avatar_url: string | null
}
export interface Subscriber {
  id: string
  email: string
  full_name: string | null
  is_confirmed: boolean
  is_active: boolean
  source: string | null
  created_at: string
  confirmed_at: string | null
}
export interface Campaign {
  id: string
  title: string
  subject: string
  body_html: string
  sent_count: number
  status: string
  sent_at: string | null
  created_at: string
  created_by_name: string | null
}
export interface SiteSettings {
  site_name: string
  site_tagline: string
  site_email: string
  allow_registration: boolean
  allow_comments: boolean
  require_moderation: boolean
  maintenance_mode: boolean
}
export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  total_pages: number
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

export function fetchStats(): Promise<ApiResponse<DashboardStats>> {
  return apiFetch("/admin/stats")
}

export function fetchArticles(
  page = 1,
  limit = 20,
): Promise<ApiResponse<Paginated<AdminArticle>>> {
  return apiFetch(`/admin/articles?page=${page}&limit=${limit}`)
}

export function fetchAnalytics(
  articleId: string,
): Promise<ApiResponse<ArticleAnalytics>> {
  return apiFetch(`/admin/analytics/${articleId}`)
}

export function fetchUsers(
  page = 1,
  limit = 20,
): Promise<ApiResponse<Paginated<AdminUser>>> {
  return apiFetch(`/admin/users?page=${page}&limit=${limit}`)
}

export function updateUserRole(
  userId: string,
  role: string,
): Promise<ApiResponse<User>> {
  return apiFetch(`/admin/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  })
}

export function updateUserStatus(
  userId: string,
  status: string,
): Promise<ApiResponse<User>> {
  return apiFetch(`/admin/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
}

export function fetchSubscribers(
  page = 1,
  limit = 20,
): Promise<ApiResponse<Paginated<Subscriber>>> {
  return apiFetch(`/newsletter/subscribers?page=${page}&limit=${limit}`)
}

export function fetchCampaigns(): Promise<ApiResponse<Campaign[]>> {
  return apiFetch("/newsletter/campaigns")
}

export function sendCampaign(payload: { title: string; subject: string; body_html: string; body_text?: string }): Promise<ApiResponse<{ id: string }>> {
  return apiFetch("/newsletter/send", { method: "POST", body: JSON.stringify(payload) })
}

export function fetchSettings(): Promise<ApiResponse<SiteSettings>> {
  return apiFetch("/admin/settings")
}

export function updateSettings(
  settings: Partial<SiteSettings>,
): Promise<ApiResponse<SiteSettings>> {
  return apiFetch("/admin/settings", {
    method: "PATCH",
    body: JSON.stringify(settings),
  })
}
