import { NextResponse } from "next/server"
import {
  COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  proxyToBackend,
  proxyFormDataToBackend,
  createErrorResponse,
  attemptTokenRefresh,
  getCookieValue,
  setTokensOnResponse,
  clearTokensOnResponse,
} from "@/lib/api/auth-helpers"

async function handleBackendProxy(
  request: Request,
  { path }: { path: string[] },
) {
  const backendPath = "/" + path.join("/")
  const url = new URL(request.url)
  const fullPath = backendPath + url.search

  const accessToken = getCookieValue(request, COOKIE_NAME)
  const refreshTokenValue = getCookieValue(request, REFRESH_COOKIE_NAME)

  const method = request.method
  const contentType = request.headers.get("content-type") ?? ""

  if (contentType.includes("multipart/form-data")) {
    const cloned = request.clone()
    let formData: FormData
    try {
      formData = await request.formData()
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid form data" },
        { status: 400 },
      )
    }

    let backendRes: Response
    try {
      backendRes = await proxyFormDataToBackend(fullPath, method, formData, accessToken)
    } catch {
      return NextResponse.json(
        { success: false, message: "Backend service unavailable" },
        { status: 502 },
      )
    }

    if (backendRes.status === 401 && refreshTokenValue) {
      const tokens = await attemptTokenRefresh(refreshTokenValue)
      if (tokens) {
        let retryRes: Response
        try {
          const retryFormData = await cloned.formData()
          retryRes = await proxyFormDataToBackend(fullPath, method, retryFormData, tokens.accessToken)
        } catch {
          return NextResponse.json(
            { success: false, message: "Backend service unavailable" },
            { status: 502 },
          )
        }
        const retryJson = await retryRes.json().catch(() => ({}))
        const response = NextResponse.json(retryJson, { status: retryRes.status })
        setTokensOnResponse(response, tokens.accessToken, tokens.refreshToken)
        return response
      }

      const errJson = await backendRes.json().catch(() => ({ message: "Unauthorized" }))
      const response = NextResponse.json(errJson, { status: 401 })
      clearTokensOnResponse(response)
      return response
    }

    const json = await backendRes.json().catch(() => ({}))
    return NextResponse.json(json, { status: backendRes.status })
  }

  let body: unknown | undefined
  if (method !== "GET" && method !== "HEAD") {
    const text = await request.text().catch(() => "")
    if (text) {
      try {
        body = JSON.parse(text)
      } catch {
        body = text
      }
    }
  }

  let backendRes: Response
  try {
    backendRes = await proxyToBackend(fullPath, method, body, accessToken)
  } catch {
    return NextResponse.json(
      { success: false, message: "Backend service unavailable" },
      { status: 502 },
    )
  }

  if (backendRes.status === 401 && refreshTokenValue) {
    const tokens = await attemptTokenRefresh(refreshTokenValue)
    if (tokens) {
      let retryRes: Response
      try {
        retryRes = await proxyToBackend(fullPath, method, body, tokens.accessToken)
      } catch {
        return NextResponse.json(
          { success: false, message: "Backend service unavailable" },
          { status: 502 },
        )
      }
      const retryJson = await retryRes.json().catch(() => ({}))
      const response = NextResponse.json(retryJson, { status: retryRes.status })
      setTokensOnResponse(response, tokens.accessToken, tokens.refreshToken)
      return response
    }

    const errJson = await backendRes.json().catch(() => ({ message: "Unauthorized" }))
    const response = NextResponse.json(errJson, { status: 401 })
    clearTokensOnResponse(response)
    return response
  }

  const json = await backendRes.json().catch(() => ({}))
  return NextResponse.json(json, { status: backendRes.status })
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return handleBackendProxy(request, await params)
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return handleBackendProxy(request, await params)
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return handleBackendProxy(request, await params)
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return handleBackendProxy(request, await params)
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return handleBackendProxy(request, await params)
}
