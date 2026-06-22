import type { ApiResponse } from "@/lib/types"

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json()
  if (!res.ok) {
    const err = new Error(json.message ?? "Request failed") as Error & { status: number; data: unknown }
    err.status = res.status
    err.data = json
    throw err
  }
  return json
}

export function refreshToken(): Promise<ApiResponse<{ accessToken: string }>> {
  return fetch("/api/auth/refresh", { method: "POST" }).then(r => handleResponse<ApiResponse<{ accessToken: string }>>(r))
}

export function verifyEmail(token: string): Promise<ApiResponse<null>> {
  return fetch("/api/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  }).then(r => handleResponse<ApiResponse<null>>(r))
}

export function requestMagicLink(email: string): Promise<ApiResponse<null>> {
  return fetch("/api/auth/magic-link", {
    method: "POST",
    body: JSON.stringify({ action: "request", email }),
  }).then(r => handleResponse<ApiResponse<null>>(r))
}

export function verifyMagicLink(token: string): Promise<ApiResponse<{ accessToken: string }>> {
  return fetch("/api/auth/magic-link", {
    method: "POST",
    body: JSON.stringify({ action: "verify", token }),
  }).then(r => handleResponse<ApiResponse<{ accessToken: string }>>(r))
}

export function forgotPassword(email: string): Promise<ApiResponse<null>> {
  return fetch("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  }).then(r => handleResponse<ApiResponse<null>>(r))
}

export function resetPassword(token: string, password: string): Promise<ApiResponse<null>> {
  return fetch("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  }).then(r => handleResponse<ApiResponse<null>>(r))
}
