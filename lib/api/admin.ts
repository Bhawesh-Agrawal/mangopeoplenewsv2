import type { ApiResponse, User } from "@/lib/types"

export interface DashboardStats {
  totalArticles: number
  totalUsers: number
  totalViews: number
  totalComments: number
}
export interface AdminArticle {
  id: string
  title: string
  slug: string
  author_name: string
  category_name: string
  status: string
  view_count: number
  published_at: string | null
  created_at: string
}
export interface ArticleAnalytics {
  views: { date: string; count: number }[]
  totalViews: number
  uniqueVisitors: number
  avgTimeOnPage: number
}
export interface AdminUser {
  id: string
  email: string
  full_name: string
  role: string
  status: string
  created_at: string
}
export interface Subscriber {
  id: string
  email: string
  full_name: string | null
  subscribed_at: string
  is_active: boolean
}
export interface Campaign {
  id: string
  subject: string
  sent_at: string | null
  status: string
  open_rate: number
  click_rate: number
}
export interface SiteSettings {
  site_name: string
  site_description: string
  logo_url: string
  favicon_url: string
  social_links: Record<string, string>
}
export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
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

export function sendCampaign(): Promise<ApiResponse<{ id: string }>> {
  return apiFetch("/newsletter/send", { method: "POST" })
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
