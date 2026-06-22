import { describe, it, expect, vi, beforeEach } from "vitest"
import { COOKIE_NAME } from "../lib/api/auth-helpers"

function mockBackendResponse(ok: boolean, status: number, json: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify(json), { status }),
    ),
  )
}

beforeEach(() => {
  process.env.BACKEND_API_URL = "http://localhost:8000/api/v1"
  vi.restoreAllMocks()
})

// ── Login route ────────────────────────────────────────────────

describe("POST /api/auth/login", () => {
  it("returns 200 and sets cookie on successful login", async () => {
    mockBackendResponse(true, 200, {
      success: true,
      data: { accessToken: "jwt-token", user: { id: "1", email: "a@b.com" } },
    })

    const { POST } = await import("../app/api/auth/login/route")
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "a@b.com", password: "secret" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(200)
    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toContain(`${COOKIE_NAME}=jwt-token`)
    expect(setCookie).toContain("HttpOnly")

    const json = await res.json()
    expect(json.success).toBe(true)
    expect(json.data.user.email).toBe("a@b.com")
  })

  it("returns 401 on invalid credentials", async () => {
    mockBackendResponse(false, 401, {
      success: false,
      message: "Invalid email or password",
    })

    const { POST } = await import("../app/api/auth/login/route")
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "bad", password: "wrong" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.message).toBe("Invalid email or password")
  })

  it("returns 500 on backend error", async () => {
    mockBackendResponse(false, 500, { message: "Server error" })

    const { POST } = await import("../app/api/auth/login/route")
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "a@b.com", password: "secret" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(500)
  })
})

// ── Register route ─────────────────────────────────────────────

describe("POST /api/auth/register", () => {
  it("returns 200 on successful registration", async () => {
    mockBackendResponse(true, 200, {
      success: true,
      data: { id: "1", email: "new@user.com" },
    })

    const { POST } = await import("../app/api/auth/register/route")
    const req = new Request("http://localhost/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email: "new@user.com", password: "secret", full_name: "New User" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.email).toBe("new@user.com")
  })
})

// ── Google login route ─────────────────────────────────────────

describe("POST /api/auth/google", () => {
  it("returns 200 and sets cookie on successful Google login", async () => {
    mockBackendResponse(true, 200, {
      success: true,
      data: { accessToken: "google-jwt", user: { id: "1", email: "google@user.com" } },
    })

    const { POST } = await import("../app/api/auth/google/route")
    const req = new Request("http://localhost/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ id_token: "google-id-token" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(200)
    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toContain(`${COOKIE_NAME}=google-jwt`)
  })

  it("returns 400 when id_token is missing", async () => {
    const { POST } = await import("../app/api/auth/google/route")
    const req = new Request("http://localhost/api/auth/google", {
      method: "POST",
      body: JSON.stringify({}),
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.message).toContain("id_token")
  })
})

// ── Logout route ───────────────────────────────────────────────

describe("POST /api/auth/logout", () => {
  it("clears the auth cookie", async () => {
    mockBackendResponse(true, 200, { success: true })

    const { POST } = await import("../app/api/auth/logout/route")
    const req = new Request("http://localhost/api/auth/logout", { method: "POST" })
    const res = await POST()

    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toContain("Max-Age=0")
    expect(setCookie).toContain(`${COOKIE_NAME}=`)

    const json = await res.json()
    expect(json.success).toBe(true)
  })

  it("clears cookie even if backend logout fails", async () => {
    mockBackendResponse(false, 500, { message: "Server error" })

    const { POST } = await import("../app/api/auth/logout/route")
    const req = new Request("http://localhost/api/auth/logout", { method: "POST" })
    const res = await POST()

    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toContain("Max-Age=0")
  })
})

// ── Me route ───────────────────────────────────────────────────

describe("GET /api/auth/me", () => {
  it("returns user when valid token cookie is present", async () => {
    mockBackendResponse(true, 200, {
      success: true,
      data: { id: "1", email: "user@test.com", role: "reader" },
    })

    const { GET } = await import("../app/api/auth/me/route")
    const req = new Request("http://localhost/api/auth/me", {
      method: "GET",
      headers: { Cookie: `${COOKIE_NAME}=valid-jwt` },
    })
    const res = await GET(req)

    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.email).toBe("user@test.com")
  })

  it("returns 401 when no cookie", async () => {
    const { GET } = await import("../app/api/auth/me/route")
    const req = new Request("http://localhost/api/auth/me", { method: "GET" })
    const res = await GET(req)

    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.message).toBe("Not authenticated")
  })

  it("returns 401 when backend rejects token", async () => {
    mockBackendResponse(false, 401, { message: "Token expired" })

    const { GET } = await import("../app/api/auth/me/route")
    const req = new Request("http://localhost/api/auth/me", {
      method: "GET",
      headers: { Cookie: `${COOKIE_NAME}=expired-jwt` },
    })
    const res = await GET(req)

    expect(res.status).toBe(401)
  })
})

// ── Magic link route ───────────────────────────────────────────

describe("POST /api/auth/magic-link", () => {
  it("handles magic link request", async () => {
    mockBackendResponse(true, 200, { success: true })

    const { POST } = await import("../app/api/auth/magic-link/route")
    const req = new Request("http://localhost/api/auth/magic-link", {
      method: "POST",
      body: JSON.stringify({ action: "request", email: "user@test.com" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(200)
  })

  it("handles magic link verify and sets cookie", async () => {
    mockBackendResponse(true, 200, {
      success: true,
      data: { accessToken: "magic-jwt", user: { id: "1" } },
    })

    const { POST } = await import("../app/api/auth/magic-link/route")
    const req = new Request("http://localhost/api/auth/magic-link", {
      method: "POST",
      body: JSON.stringify({ action: "verify", token: "verify-token" }),
    })
    const res = await POST(req)

    const setCookie = res.headers.get("set-cookie")
    expect(setCookie).toContain(`${COOKIE_NAME}=magic-jwt`)
  })

  it("returns 400 for invalid action", async () => {
    const { POST } = await import("../app/api/auth/magic-link/route")
    const req = new Request("http://localhost/api/auth/magic-link", {
      method: "POST",
      body: JSON.stringify({ action: "invalid" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
  })

  it("returns 400 when email missing for request", async () => {
    const { POST } = await import("../app/api/auth/magic-link/route")
    const req = new Request("http://localhost/api/auth/magic-link", {
      method: "POST",
      body: JSON.stringify({ action: "request" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.message).toContain("email")
  })

  it("returns 400 when token missing for verify", async () => {
    const { POST } = await import("../app/api/auth/magic-link/route")
    const req = new Request("http://localhost/api/auth/magic-link", {
      method: "POST",
      body: JSON.stringify({ action: "verify" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.message).toContain("token")
  })
})

// ── Verify email route ─────────────────────────────────────────

describe("POST /api/auth/verify-email", () => {
  it("returns 200 on successful verification", async () => {
    mockBackendResponse(true, 200, { success: true, message: "Email verified" })

    const { POST } = await import("../app/api/auth/verify-email/route")
    const req = new Request("http://localhost/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token: "verify-token" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.message).toBe("Email verified")
  })
})

// ── Forgot password route ──────────────────────────────────────

describe("POST /api/auth/forgot-password", () => {
  it("returns 200 on success", async () => {
    mockBackendResponse(true, 200, { success: true })

    const { POST } = await import("../app/api/auth/forgot-password/route")
    const req = new Request("http://localhost/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "user@test.com" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.success).toBe(true)
  })
})

// ── Reset password route ───────────────────────────────────────

describe("POST /api/auth/reset-password", () => {
  it("returns 200 on success", async () => {
    mockBackendResponse(true, 200, { success: true })

    const { POST } = await import("../app/api/auth/reset-password/route")
    const req = new Request("http://localhost/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token: "reset-token", password: "new-pass" }),
    })
    const res = await POST(req)

    expect(res.status).toBe(200)
  })
})
