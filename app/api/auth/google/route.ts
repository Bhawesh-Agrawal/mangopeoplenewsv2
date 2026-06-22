import { createErrorResponse } from "@/lib/api/auth-helpers"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { id_token } = body
    if (!id_token) {
      return createErrorResponse("Missing id_token", 400)
    }

    const { proxyToBackend, createAuthResponse, extractRefreshToken } = await import(
      "@/lib/api/auth-helpers"
    )
    const backendRes = await proxyToBackend("/auth/google", "POST", { id_token })
    const json = await backendRes.json()

    if (!backendRes.ok) {
      return createErrorResponse(
        json.message ?? json.error ?? "Google login failed",
        backendRes.status,
      )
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
