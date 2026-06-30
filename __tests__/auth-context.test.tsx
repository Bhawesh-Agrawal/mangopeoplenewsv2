import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { AuthProvider, useAuth } from "@/lib/auth/AuthContext"
import type { User } from "@/lib/types"

const mockUser: User = {
  id: "1",
  email: "test@example.com",
  full_name: "Test User",
  role: "editor",
  status: "active",
  email_verified: true,
  created_at: "2025-01-01T00:00:00Z",
  auth_provider: "local",
  avatar_url: null,
  bio: null,
}

function TestConsumer() {
  const { user, isLoggedIn, isEditor, isAuthor, isSuperAdmin, loading, login, logout, refresh } = useAuth()
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="logged-in">{String(isLoggedIn)}</span>
      <span data-testid="is-editor">{String(isEditor)}</span>
      <span data-testid="is-author">{String(isAuthor)}</span>
      <span data-testid="is-super-admin">{String(isSuperAdmin)}</span>
      <span data-testid="user-email">{user?.email ?? "none"}</span>
      <button data-testid="login-btn" onClick={() => login("a@b.com", "pass")}>Login</button>
      <button data-testid="logout-btn" onClick={() => logout()}>Logout</button>
      <button data-testid="refresh-btn" onClick={() => refresh()}>Refresh</button>
    </div>
  )
}

describe("AuthContext", () => {
  beforeEach(() => {
    // Simulate a logged-in cookie so the cookie guard in fetchUser proceeds
    document.cookie = "mpn_token=fake-token"
    // Mock successful /api/auth/me (called on mount)
    global.fetch = vi.fn().mockImplementation((url: string) => {
      if (url === "/api/auth/me") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ data: mockUser }),
        } as Response)
      }
      if (url === "/api/auth/login") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ data: mockUser }),
        } as Response)
      }
      if (url === "/api/auth/logout") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({}),
        } as Response)
      }
      if (url === "/api/auth/refresh") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ data: mockUser }),
        } as Response)
      }
      return Promise.reject(new Error(`unexpected url: ${url}`))
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    document.cookie = "mpn_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT"
  })

  it("throws when useAuth is used outside AuthProvider", () => {
    expect(() => render(<TestConsumer />)).toThrow(
      "useAuth must be used within an AuthProvider",
    )
  })

  it("loads user on mount from /api/auth/me", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    await waitFor(() => {
      expect(screen.getByTestId("logged-in").textContent).toBe("true")
    })
    expect(screen.getByTestId("user-email").textContent).toBe("test@example.com")
  })

  it("sets isEditor=true for editor role", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    await waitFor(() => {
      expect(screen.getByTestId("is-editor").textContent).toBe("true")
    })
    expect(screen.getByTestId("is-author").textContent).toBe("true")
    expect(screen.getByTestId("is-super-admin").textContent).toBe("false")
  })

  it("sets isLoggedIn=false when /api/auth/me returns non-ok", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({}),
    } as Response)

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    await waitFor(() => {
      expect(screen.getByTestId("logged-in").textContent).toBe("false")
    })
  })

  it("calls login and fetches user", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    await waitFor(() => {
      expect(screen.getByTestId("logged-in").textContent).toBe("true")
    })
    // Reset and test login flow
    fireEvent.click(screen.getByTestId("login-btn"))
    await waitFor(() => {
      expect(screen.getByTestId("user-email").textContent).toBe("test@example.com")
    })
  })

  it("calls logout and clears user", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    await waitFor(() => {
      expect(screen.getByTestId("logged-in").textContent).toBe("true")
    })
    fireEvent.click(screen.getByTestId("logout-btn"))
    await waitFor(() => {
      expect(screen.getByTestId("logged-in").textContent).toBe("false")
    })
    expect(screen.getByTestId("user-email").textContent).toBe("none")
  })

  it("calls refresh to re-fetch user", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    )
    await waitFor(() => {
      expect(screen.getByTestId("logged-in").textContent).toBe("true")
    })
    fireEvent.click(screen.getByTestId("refresh-btn"))
    await waitFor(() => {
      expect(screen.getByTestId("user-email").textContent).toBe("test@example.com")
    })
  })

  it("handles login failure by throwing enriched error", async () => {
    global.fetch = vi.fn().mockImplementation((url: string) => {
      if (url === "/api/auth/me") {
        return Promise.resolve({
          ok: false,
          json: () => Promise.resolve({}),
        } as Response)
      }
      if (url === "/api/auth/login") {
        return Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: "Invalid credentials" }),
        } as Response)
      }
      return Promise.reject(new Error(`unexpected url: ${url}`))
    })

    let caught: any = null
    // Mock the login button to call login() directly and catch the error
    const origFetch = global.fetch
    function LoginWrapper() {
      const { login, isLoggedIn } = useAuth()
      return (
        <div>
          <span data-testid="logged-in">{String(isLoggedIn)}</span>
          <button
            data-testid="login-btn"
            onClick={async () => {
              try {
                await login("a@b.com", "pass")
              } catch (e) {
                caught = e
              }
            }}
          >
            Login
          </button>
        </div>
      )
    }

    render(
      <AuthProvider>
        <LoginWrapper />
      </AuthProvider>,
    )
    await waitFor(() => {
      expect(screen.getByTestId("logged-in").textContent).toBe("false")
    })
    fireEvent.click(screen.getByTestId("login-btn"))
    await waitFor(() => {
      expect(caught).not.toBeNull()
    })
    expect(caught.status).toBe(401)
    expect(caught.data.message).toBe("Invalid credentials")
    global.fetch = origFetch
  })
})
