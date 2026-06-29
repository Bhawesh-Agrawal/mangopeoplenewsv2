import { NextResponse } from "next/server"

export const COOKIE_NAME = "mpn_token"
export const REFRESH_COOKIE_NAME = "mpn_refresh"
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  }
}

export function getBackendUrl(): string {
  const url = process.env.BACKEND_API_URL
  if (!url) throw new Error("BACKEND_API_URL environment variable is not set")
  return url
}

export function getSiteUrl(): string {
  return process.env.SITE_URL || "https://www.mangopeoplenews.com"
}

export function extractRefreshToken(backendRes: Response): string | undefined {
  const setCookie = backendRes.headers.get("set-cookie")
  if (!setCookie) return undefined
  for (const part of setCookie.split(";")) {
    const trimmed = part.trim()
    if (trimmed.startsWith("refreshToken=")) {
      return trimmed.slice("refreshToken=".length)
    }
  }
  return undefined
}

export function createAuthResponse(
  data: unknown,
  options?: { accessToken?: string; refreshToken?: string; status?: number },
) {
  const res = NextResponse.json(data, { status: options?.status ?? 200 })
  if (options?.accessToken) {
    res.cookies.set(COOKIE_NAME, options.accessToken, cookieOptions(COOKIE_MAX_AGE))
  }
  if (options?.refreshToken) {
    res.cookies.set(REFRESH_COOKIE_NAME, options.refreshToken, cookieOptions(COOKIE_MAX_AGE))
  }
  return res
}

export function clearAuthResponse(data?: unknown) {
  const res = NextResponse.json(data ?? { success: true })
  for (const name of [COOKIE_NAME, REFRESH_COOKIE_NAME]) {
    res.cookies.set(name, "", cookieOptions(0))
  }
  return res
}

export async function proxyToBackend(
  path: string,
  method: string,
  body?: unknown,
  token?: string,
): Promise<Response> {
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (token) headers["Authorization"] = `Bearer ${token}`
  return fetch(`${getBackendUrl()}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
}

export async function proxyFormDataToBackend(
  path: string,
  method: string,
  formData: FormData,
  token?: string,
): Promise<Response> {
  const headers: Record<string, string> = {}
  if (token) headers["Authorization"] = `Bearer ${token}`
  return fetch(`${getBackendUrl()}${path}`, {
    method,
    headers,
    body: formData,
  })
}

export function createErrorResponse(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status })
}

export async function attemptTokenRefresh(
  refreshToken: string,
): Promise<{ accessToken: string; refreshToken: string } | null> {
  try {
    const res = await fetch(`${getBackendUrl()}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    })
    if (!res.ok) return null

    const json = await res.json()
    const accessToken = json?.data?.accessToken
    if (!accessToken) return null

    const newRefreshToken = extractRefreshToken(res)
    if (!newRefreshToken) return null

    return { accessToken, refreshToken: newRefreshToken }
  } catch {
    return null
  }
}

export function getCookieValue(request: Request, name: string): string | undefined {
  const cookieHeader = request.headers.get("cookie") ?? ""
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim()
    if (trimmed.startsWith(`${name}=`)) {
      return trimmed.slice(name.length + 1)
    }
  }
  return undefined
}

export function setTokensOnResponse(
  res: NextResponse,
  accessToken: string,
  refreshToken: string,
) {
  res.cookies.set(COOKIE_NAME, accessToken, cookieOptions(COOKIE_MAX_AGE))
  res.cookies.set(REFRESH_COOKIE_NAME, refreshToken, cookieOptions(COOKIE_MAX_AGE))
}

export function clearTokensOnResponse(res: NextResponse) {
  for (const name of [COOKIE_NAME, REFRESH_COOKIE_NAME]) {
    res.cookies.set(name, "", cookieOptions(0))
  }
}

export async function handleAuthProxy(
  path: string,
  request: Request,
): Promise<NextResponse> {
  try {
    const body = await request.json()
    const backendRes = await proxyToBackend(path, "POST", body)
    const json = await backendRes.json()

    if (!backendRes.ok) {
      return NextResponse.json(json, { status: backendRes.status })
    }

    const accessToken = json?.data?.accessToken
    const refreshToken = extractRefreshToken(backendRes)
    return createAuthResponse(json, { accessToken, refreshToken, status: backendRes.status })
  } catch (err) {
    return createErrorResponse(
      err instanceof Error ? err.message : "Internal server error",
      500,
    )
  }
}
