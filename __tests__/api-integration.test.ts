import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"

// Mock localStorage for fingerprint
const localStorageStore: Record<string, string> = {}
beforeEach(() => {
  vi.stubGlobal("navigator", {
    userAgent: "test-agent",
    language: "en-US",
    hardwareConcurrency: 4,
  })
  vi.stubGlobal("screen", { width: 1920, height: 1080, colorDepth: 24 })
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => localStorageStore[k] ?? null,
    setItem: (k: string, v: string) => { localStorageStore[k] = v },
    removeItem: (k: string) => { delete localStorageStore[k] },
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  Object.keys(localStorageStore).forEach(k => delete localStorageStore[k])
})

// We'll set up fetch mocks per test
function mockFetch(ok: boolean, data: unknown, status = 200) {
  global.fetch = vi.fn().mockResolvedValue({
    ok,
    status,
    json: () => Promise.resolve(data),
  } as Response)
}

// ── Articles API ───────────────────────────────────────────
describe("articles API", () => {
  it("getArticles fetches articles with params", async () => {
    const { getArticles } = await import("@/lib/api/articles")
    mockFetch(true, { data: [], total: 0, page: 1, limit: 10, totalPages: 0 })
    const result = await getArticles({ page: 2, limit: 5, category: "tech" })
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/articles?page=2&limit=5&category=tech",
      expect.objectContaining({
        headers: { "Content-Type": "application/json" },
      }),
    )
    expect(result).toEqual({ data: [], total: 0, page: 1, limit: 10, totalPages: 0 })
  })

  it("getArticles without params fetches base path", async () => {
    const { getArticles } = await import("@/lib/api/articles")
    mockFetch(true, { data: [] })
    await getArticles()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/articles",
      expect.anything(),
    )
  })

  it("getArticle fetches by slug", async () => {
    const { getArticle } = await import("@/lib/api/articles")
    mockFetch(true, { data: { id: "1", title: "Test" } })
    const result = await getArticle("test-article")
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/articles/test-article",
      expect.anything(),
    )
    expect(result.data.title).toBe("Test")
  })

  it("getTrending fetches with default limit", async () => {
    const { getTrending } = await import("@/lib/api/articles")
    mockFetch(true, { data: [] })
    await getTrending()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/articles/trending?limit=6",
      expect.anything(),
    )
  })

  it("getTrending fetches with custom limit", async () => {
    const { getTrending } = await import("@/lib/api/articles")
    mockFetch(true, { data: [] })
    await getTrending(3)
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/articles/trending?limit=3",
      expect.anything(),
    )
  })

  it("getRelatedArticles fetches related", async () => {
    const { getRelatedArticles } = await import("@/lib/api/articles")
    mockFetch(true, { data: [] })
    await getRelatedArticles("abc123")
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/articles/abc123/related",
      expect.anything(),
    )
  })

  it("toggleLike sends POST with fingerprint", async () => {
    const { toggleLike } = await import("@/lib/api/articles")
    mockFetch(true, { data: { liked: true, like_count: 5 } })
    const result = await toggleLike("article-1")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[0]).toBe("/api/backend/articles/article-1/like")
    expect(call[1].method).toBe("POST")
    const body = JSON.parse(call[1].body)
    expect(body).toHaveProperty("fingerprint")
    expect(result.data.liked).toBe(true)
  })

  it("getLikeStatus fetches with fingerprint query", async () => {
    const { getLikeStatus } = await import("@/lib/api/articles")
    mockFetch(true, { data: { liked: false, like_count: 0 } })
    const result = await getLikeStatus("article-1")
    const url = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0][0] as string
    expect(url).toContain("/api/backend/articles/article-1/like?fingerprint=")
    expect(result.data.liked).toBe(false)
  })

  it("getComments fetches comments for article", async () => {
    const { getComments } = await import("@/lib/api/articles")
    mockFetch(true, { data: [] })
    await getComments("article-1")
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/comments/article/article-1",
      expect.anything(),
    )
  })

  it("postComment sends POST with article_id and body", async () => {
    const { postComment } = await import("@/lib/api/articles")
    mockFetch(true, { data: { id: "c1", body: "Nice!" } })
    await postComment("article-1", "Nice!")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[0]).toBe("/api/backend/comments")
    expect(call[1].method).toBe("POST")
    expect(JSON.parse(call[1].body)).toEqual({
      article_id: "article-1",
      body: "Nice!",
    })
  })

  it("postComment sends parent_id for reply", async () => {
    const { postComment } = await import("@/lib/api/articles")
    mockFetch(true, { data: { id: "c2" } })
    await postComment("article-1", "Reply!", "parent-1")
    const body = JSON.parse(
      (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0][1].body,
    )
    expect(body.parent_id).toBe("parent-1")
  })

  it("deleteComment sends DELETE", async () => {
    const { deleteComment } = await import("@/lib/api/articles")
    mockFetch(true, {})
    await deleteComment("c1")
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/comments/c1",
      expect.objectContaining({ method: "DELETE" }),
    )
  })

  it("getReviewQueue fetches review queue", async () => {
    const { getReviewQueue } = await import("@/lib/api/articles")
    mockFetch(true, { data: [] })
    await getReviewQueue()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/articles/review",
      expect.anything(),
    )
  })

  it("reviewAction sends PATCH with action", async () => {
    const { reviewAction } = await import("@/lib/api/articles")
    mockFetch(true, { data: { id: "a1", slug: "test", title: "Test", status: "approved" } })
    await reviewAction("a1", "approve")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[0]).toBe("/api/backend/articles/a1/review-action")
    expect(call[1].method).toBe("PATCH")
    expect(JSON.parse(call[1].body)).toEqual({ action: "approve" })
  })

  it("dispatches auth:session-expired on 401", async () => {
    const { getArticles } = await import("@/lib/api/articles")
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ message: "Unauthorized" }),
    } as Response)
    const addEventListener = vi.fn()
    vi.stubGlobal("window", { ...window, dispatchEvent: vi.fn() })
    await getArticles()
    expect(window.dispatchEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: "auth:session-expired" }),
    )
  })

  it("does not dispatch auth:session-expired on auth endpoints", async () => {
    const { refreshToken } = await import("@/lib/api/auth")
    const dispatchEvent = vi.fn()
    vi.stubGlobal("window", { ...window, dispatchEvent })
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ message: "Unauthorized" }),
    } as Response)
    await refreshToken().catch(() => {})
    expect(dispatchEvent).not.toHaveBeenCalled()
  })
})

// ── Auth API ───────────────────────────────────────────────
describe("auth API", () => {
  it("refreshToken calls /api/auth/refresh", async () => {
    const { refreshToken } = await import("@/lib/api/auth")
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: { accessToken: "new-token" } }),
    } as Response)
    const result = await refreshToken()
    expect(global.fetch).toHaveBeenCalledWith("/api/auth/refresh", { method: "POST" })
    expect(result.data.accessToken).toBe("new-token")
  })

  it("refreshToken throws enriched error on failure", async () => {
    const { refreshToken } = await import("@/lib/api/auth")
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ message: "Token expired" }),
    } as Response)
    let err: any
    try {
      await refreshToken()
    } catch (e) {
      err = e
    }
    expect(err).toBeTruthy()
    expect(err.status).toBe(401)
    expect(err.data.message).toBe("Token expired")
  })

  it("verifyEmail sends POST with token", async () => {
    const { verifyEmail } = await import("@/lib/api/auth")
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: null }),
    } as Response)
    await verifyEmail("tok123")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[0]).toBe("/api/auth/verify-email")
    expect(call[1].method).toBe("POST")
    expect(JSON.parse(call[1].body)).toEqual({ token: "tok123" })
  })

  it("requestMagicLink sends POST with email", async () => {
    const { requestMagicLink } = await import("@/lib/api/auth")
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: null }),
    } as Response)
    await requestMagicLink("test@example.com")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(JSON.parse(call[1].body)).toEqual({
      action: "request",
      email: "test@example.com",
    })
  })

  it("verifyMagicLink sends POST with token", async () => {
    const { verifyMagicLink } = await import("@/lib/api/auth")
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: { accessToken: "tok" } }),
    } as Response)
    await verifyMagicLink("magic-tok")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(JSON.parse(call[1].body)).toEqual({
      action: "verify",
      token: "magic-tok",
    })
  })

  it("forgotPassword sends POST with email", async () => {
    const { forgotPassword } = await import("@/lib/api/auth")
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: null }),
    } as Response)
    await forgotPassword("user@example.com")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(JSON.parse(call[1].body)).toEqual({ email: "user@example.com" })
  })

  it("resetPassword sends POST with token and password", async () => {
    const { resetPassword } = await import("@/lib/api/auth")
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: null }),
    } as Response)
    await resetPassword("reset-tok", "newpass123")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(JSON.parse(call[1].body)).toEqual({
      token: "reset-tok",
      password: "newpass123",
    })
  })
})

// ── Admin API ──────────────────────────────────────────────
describe("admin API", () => {
  it("fetchStats calls /admin/stats", async () => {
    const { fetchStats } = await import("@/lib/api/admin")
    mockFetch(true, { data: { articles: { total: 10 }, users: { total: 5 } } })
    const result = await fetchStats()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/admin/stats",
      expect.anything(),
    )
    expect(result.data.articles.total).toBe(10)
  })

  it("fetchArticles uses page and limit params", async () => {
    const { fetchArticles } = await import("@/lib/api/admin")
    mockFetch(true, { data: { data: [], total: 0, page: 2, limit: 10, totalPages: 0 } })
    await fetchArticles(2, 10)
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/admin/articles?page=2&limit=10",
      expect.anything(),
    )
  })

  it("fetchUsers uses default page and limit", async () => {
    const { fetchUsers } = await import("@/lib/api/admin")
    mockFetch(true, { data: { data: [], total: 0, page: 1, limit: 20, totalPages: 0 } })
    await fetchUsers()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/admin/users?page=1&limit=20",
      expect.anything(),
    )
  })

  it("updateUserRole sends PATCH with role", async () => {
    const { updateUserRole } = await import("@/lib/api/admin")
    mockFetch(true, { data: { id: "u1", role: "admin" } })
    await updateUserRole("u1", "admin")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[0]).toBe("/api/backend/admin/users/u1/role")
    expect(call[1].method).toBe("PATCH")
    expect(JSON.parse(call[1].body)).toEqual({ role: "admin" })
  })

  it("updateUserStatus sends PATCH with status", async () => {
    const { updateUserStatus } = await import("@/lib/api/admin")
    mockFetch(true, { data: { id: "u1", status: "suspended" } })
    await updateUserStatus("u1", "suspended")
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[1].method).toBe("PATCH")
    expect(JSON.parse(call[1].body)).toEqual({ status: "suspended" })
  })

  it("fetchAnalytics calls with articleId", async () => {
    const { fetchAnalytics } = await import("@/lib/api/admin")
    mockFetch(true, { data: { views: [], totalViews: 0, uniqueVisitors: 0, avgTimeOnPage: 0 } })
    await fetchAnalytics("article-1")
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/admin/analytics/article-1",
      expect.anything(),
    )
  })

  it("fetchSubscribers uses page and limit", async () => {
    const { fetchSubscribers } = await import("@/lib/api/admin")
    mockFetch(true, { data: { data: [], total: 0, page: 1, limit: 20, totalPages: 0 } })
    await fetchSubscribers(1, 20)
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/newsletter/subscribers?page=1&limit=20",
      expect.anything(),
    )
  })

  it("fetchSettings calls endpoint", async () => {
    const { fetchSettings } = await import("@/lib/api/admin")
    mockFetch(true, { data: { site_name: "Test" } })
    const result = await fetchSettings()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/admin/settings",
      expect.anything(),
    )
    expect(result.data.site_name).toBe("Test")
  })

  it("updateSettings sends PATCH with partial settings", async () => {
    const { updateSettings } = await import("@/lib/api/admin")
    mockFetch(true, { data: { site_name: "Updated" } })
    await updateSettings({ site_name: "Updated" })
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[1].method).toBe("PATCH")
    expect(JSON.parse(call[1].body)).toEqual({ site_name: "Updated" })
  })

  it("sendCampaign sends POST", async () => {
    const { sendCampaign } = await import("@/lib/api/admin")
    mockFetch(true, { data: { id: "c1" } })
    const result = await sendCampaign({ title: "Test", subject: "Test", body_html: "<p>Hello</p>" })
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/newsletter/send",
      expect.objectContaining({ method: "POST" }),
    )
    expect(result.data.id).toBe("c1")
  })

  it("fetchCampaigns calls endpoint", async () => {
    const { fetchCampaigns } = await import("@/lib/api/admin")
    mockFetch(true, { data: [] })
    await fetchCampaigns()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/newsletter/campaigns",
      expect.anything(),
    )
  })
})

// ── Categories API ─────────────────────────────────────────
describe("categories API", () => {
  it("getCategories fetches list", async () => {
    const { getCategories } = await import("@/lib/api/categories")
    mockFetch(true, { data: [] })
    await getCategories()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/categories",
      expect.anything(),
    )
  })

  it("createCategory sends POST with name", async () => {
    const { createCategory } = await import("@/lib/api/categories")
    mockFetch(true, { data: { id: "c1", name: "Tech" } })
    await createCategory({ name: "Tech" })
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[1].method).toBe("POST")
    expect(JSON.parse(call[1].body)).toEqual({ name: "Tech" })
  })

  it("createCategory includes color and sort_order", async () => {
    const { createCategory } = await import("@/lib/api/categories")
    mockFetch(true, { data: { id: "c2" } })
    await createCategory({ name: "News", color: "#ff0000", sort_order: 1 })
    const body = JSON.parse(
      (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0][1].body,
    )
    expect(body.color).toBe("#ff0000")
    expect(body.sort_order).toBe(1)
  })

  it("updateCategory sends PUT with updates", async () => {
    const { updateCategory } = await import("@/lib/api/categories")
    mockFetch(true, { data: { id: "c1", name: "Tech Updated" } })
    await updateCategory("c1", { name: "Tech Updated", is_active: false })
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[0]).toBe("/api/backend/categories/c1")
    expect(call[1].method).toBe("PUT")
    expect(JSON.parse(call[1].body)).toEqual({
      name: "Tech Updated",
      is_active: false,
    })
  })

  it("archiveCategory sends DELETE", async () => {
    const { archiveCategory } = await import("@/lib/api/categories")
    mockFetch(true, { data: { message: "Archived" } })
    const result = await archiveCategory("c1")
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/categories/c1",
      expect.objectContaining({ method: "DELETE" }),
    )
    expect(result.data.message).toBe("Archived")
  })

  it("restoreCategory sends PUT with is_active true", async () => {
    const { restoreCategory } = await import("@/lib/api/categories")
    mockFetch(true, { data: { id: "c1", name: "Test", is_active: true } })
    const result = await restoreCategory("c1")
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/categories/c1",
      expect.objectContaining({ method: "PUT" }),
    )
    expect(result.data.is_active).toBe(true)
  })

  it("getAdminCategories fetches from admin endpoint", async () => {
    const { getAdminCategories } = await import("@/lib/api/categories")
    mockFetch(true, { data: [{ id: "c1", name: "Test" }] })
    const result = await getAdminCategories()
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/backend/categories/admin",
      expect.anything(),
    )
    expect(result.data).toHaveLength(1)
  })
})

// ── Videos API ─────────────────────────────────────────────
describe("videos API", () => {
  it("createVideoArticle sends POST with payload", async () => {
    const { createVideoArticle } = await import("@/lib/api/videos")
    mockFetch(true, { data: { id: "v1", title: "Test Video" } })
    const payload = {
      title: "Test Video",
      body: "Description",
      category_id: "cat1",
      video_type: "embedded" as const,
      video_url: "https://youtube.com/watch?v=123",
      video_duration: 120,
    }
    const result = await createVideoArticle(payload)
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[0]).toBe("/api/backend/videos")
    expect(call[1].method).toBe("POST")
    expect(JSON.parse(call[1].body)).toEqual(payload)
    expect(result.data.id).toBe("v1")
  })

  it("createVideoArticle omits video_duration when not set in payload", async () => {
    const { createVideoArticle } = await import("@/lib/api/videos")
    mockFetch(true, { data: { id: "v2", title: "Test Video No Duration" } })
    const payload: Record<string, any> = {
      title: "Test Video No Duration",
      body: "Description",
      category_id: "cat1",
      video_type: "embedded",
      video_url: "https://youtube.com/watch?v=123",
    }
    await createVideoArticle(payload as any)
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    const sentBody = JSON.parse(call[1].body)
    expect(sentBody).not.toHaveProperty("video_duration")
  })

  it("updateVideoArticle sends PUT with payload", async () => {
    const { updateVideoArticle } = await import("@/lib/api/videos")
    mockFetch(true, { data: { id: "v1", title: "Updated Video" } })
    const payload = { title: "Updated Video", video_duration: 180 }
    await updateVideoArticle("v1", payload)
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    expect(call[0]).toBe("/api/backend/videos/v1")
    expect(call[1].method).toBe("PUT")
    expect(JSON.parse(call[1].body)).toEqual(payload)
  })

  it("updateVideoArticle omits video_duration when not included", async () => {
    const { updateVideoArticle } = await import("@/lib/api/videos")
    mockFetch(true, { data: { id: "v1", title: "Updated Video" } })
    const payload = { title: "Updated Video" }
    await updateVideoArticle("v1", payload)
    const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0]
    const sentBody = JSON.parse(call[1].body)
    expect(sentBody).not.toHaveProperty("video_duration")
  })
})

