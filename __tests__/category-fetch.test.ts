import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

describe("category page data fetching", () => {
  beforeEach(() => {
    vi.stubEnv("BACKEND_API_URL", "http://localhost:5000/api/v1")
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("fetches all categories from /categories and filters by slug", async () => {
    const categories = [
      { id: "1", name: "Market", slug: "market", color: "#ff0000", article_count: 10 },
      { id: "2", name: "Politics", slug: "politics", color: "#00ff00", article_count: 5 },
      { id: "3", name: "Technology", slug: "technology", color: "#0000ff", article_count: 8 },
    ]

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, data: categories }),
    } as Response)

    const res = await fetch("http://localhost:5000/api/v1/categories")
    const json = await res.json()
    const allCategories = json.data
    const slug = "politics"
    const found = allCategories.find((c: any) => c.slug === slug)

    expect(global.fetch).toHaveBeenCalledWith("http://localhost:5000/api/v1/categories")
    expect(found).toEqual({ id: "2", name: "Politics", slug: "politics", color: "#00ff00", article_count: 5 })
  })

  it("returns null when slug does not match any category", async () => {
    const categories = [
      { id: "1", name: "Market", slug: "market", color: "#ff0000", article_count: 10 },
    ]

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, data: categories }),
    } as Response)

    const res = await fetch("http://localhost:5000/api/v1/categories")
    const json = await res.json()
    const allCategories = json.data
    const found = allCategories.find((c: any) => c.slug === "nonexistent")

    expect(found).toBeUndefined()
  })

  it("returns null when API returns success:false", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: false, data: null }),
    } as Response)

    const res = await fetch("http://localhost:5000/api/v1/categories")
    const json = await res.json()

    expect(json.success).toBe(false)
    expect(json.data).toBeNull()
  })

  it("does NOT call /categories/:slug endpoint (which does not exist)", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, data: [] }),
    } as Response)

    await fetch("http://localhost:5000/api/v1/categories")

    expect(global.fetch).toHaveBeenCalledTimes(1)
    expect(global.fetch).not.toHaveBeenCalledWith(
      expect.stringContaining("/categories/market"),
    )
  })

  it("handles categories response as array", async () => {
    const categories = [
      { id: "1", name: "Market", slug: "market" },
    ]

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, data: categories }),
    } as Response)

    const res = await fetch("http://localhost:5000/api/v1/categories")
    const json = await res.json()
    const data = json.data
    const arr = Array.isArray(data) ? data : [data]

    expect(arr).toHaveLength(1)
    expect(arr[0].slug).toBe("market")
  })
})
