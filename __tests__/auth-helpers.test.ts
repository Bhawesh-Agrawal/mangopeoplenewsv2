import { describe, it, expect, vi, beforeEach } from "vitest"
import {
  COOKIE_NAME,
  createAuthResponse,
  clearAuthResponse,
  createErrorResponse,
  proxyToBackend,
} from "../lib/api/auth-helpers"

beforeEach(() => {
  process.env.BACKEND_API_URL = "http://localhost:8000/api/v1"
})

describe("createAuthResponse", () => {
  it("returns JSON response with data", () => {
    const res = createAuthResponse({ success: true, data: { user: { id: "1" } } })
    expect(res.status).toBe(200)
  })

  it("sets mpn_token cookie when token is provided", () => {
    const res = createAuthResponse({ success: true }, { accessToken: "my-jwt-token" })
    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toContain(`${COOKIE_NAME}=my-jwt-token`)
    expect(setCookie).toContain("HttpOnly")
    expect(setCookie).toContain("SameSite=lax")
    expect(setCookie).toContain("Path=/")
  })

  it("does not set cookie when no token provided", () => {
    const res = createAuthResponse({ success: true })
    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toBeNull()
  })

  it("uses custom status code", () => {
    const res = createAuthResponse({ success: false, message: "Not found" }, { status: 404 })
    expect(res.status).toBe(404)
  })

  it("sets secure flag in production", () => {
    const prevEnv = process.env.NODE_ENV
    process.env.NODE_ENV = "production"
    const res = createAuthResponse({ success: true }, { accessToken: "token" })
    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toContain("Secure")
    process.env.NODE_ENV = prevEnv
  })

  it("does not set secure flag in development", () => {
    const res = createAuthResponse({ success: true }, { accessToken: "token" })
    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).not.toContain("Secure")
  })
})

describe("clearAuthResponse", () => {
  it("clears the mpn_token cookie", () => {
    const res = clearAuthResponse()
    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toContain(`${COOKIE_NAME}=`)
    expect(setCookie).toContain("Max-Age=0")
  })

  it("returns success by default", async () => {
    const res = clearAuthResponse()
    const json = await res.json()
    expect(json).toEqual({ success: true })
  })

  it("returns custom data when provided", async () => {
    const res = clearAuthResponse({ done: true })
    const json = await res.json()
    expect(json).toEqual({ done: true })
  })
})

describe("createErrorResponse", () => {
  it("returns error JSON with correct status", async () => {
    const res = createErrorResponse("Bad request", 400)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json).toEqual({ success: false, message: "Bad request" })
  })

  it("handles 500 errors", async () => {
    const res = createErrorResponse("Server error", 500)
    expect(res.status).toBe(500)
  })

  it("handles 401 errors", async () => {
    const res = createErrorResponse("Unauthorized", 401)
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.message).toBe("Unauthorized")
  })
})

describe("proxyToBackend", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("forwards GET requests without body", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, data: { id: "1" } }),
    })
    vi.stubGlobal("fetch", mockFetch)

    const res = await proxyToBackend("/auth/me", "GET", undefined, "token123")
    const json = await res.json()

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/auth/me",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer token123",
        },
        body: undefined,
      },
    )
    expect(json).toEqual({ success: true, data: { id: "1" } })
  })

  it("forwards POST requests with body", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, data: { accessToken: "jwt", user: { id: "1" } } }),
    })
    vi.stubGlobal("fetch", mockFetch)

    const body = { email: "test@test.com", password: "secret" }
    const res = await proxyToBackend("/auth/login", "POST", body)
    const json = await res.json()

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    )
    expect(json.data.accessToken).toBe("jwt")
  })

  it("includes Authorization header when token is provided", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    })
    vi.stubGlobal("fetch", mockFetch)

    await proxyToBackend("/auth/me", "GET", undefined, "my-token")
    const callArgs = mockFetch.mock.calls[0]
    const headers = callArgs[1].headers
    expect(headers.Authorization).toBe("Bearer my-token")
  })

  it("omits Authorization header when no token", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    })
    vi.stubGlobal("fetch", mockFetch)

    await proxyToBackend("/auth/register", "POST", { email: "a@b.com" })
    const callArgs = mockFetch.mock.calls[0]
    const headers = callArgs[1].headers
    expect(headers.Authorization).toBeUndefined()
  })

  it("throws when BACKEND_API_URL is not set", async () => {
    delete process.env.BACKEND_API_URL
    await expect(proxyToBackend("/test", "GET")).rejects.toThrow(
      "BACKEND_API_URL environment variable",
    )
  })

  it("returns error responses from backend", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ message: "Invalid credentials" }),
    })
    vi.stubGlobal("fetch", mockFetch)

    const res = await proxyToBackend("/auth/login", "POST", { email: "bad", password: "wrong" })
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.message).toBe("Invalid credentials")
  })
})
