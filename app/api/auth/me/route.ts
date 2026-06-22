import {
  COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  proxyToBackend,
  createErrorResponse,
  createAuthResponse,
  attemptTokenRefresh,
  getCookieValue,
} from "@/lib/api/auth-helpers"

export async function GET(request: Request) {
  const accessToken = getCookieValue(request, COOKIE_NAME)
  const refreshTokenValue = getCookieValue(request, REFRESH_COOKIE_NAME)

  if (!accessToken) {
    return createErrorResponse("Not authenticated", 401)
  }

  try {
    let backendRes = await proxyToBackend("/auth/me", "GET", undefined, accessToken)

    if (backendRes.status === 401 && refreshTokenValue) {
      const tokens = await attemptTokenRefresh(refreshTokenValue)
      if (tokens) {
        backendRes = await proxyToBackend("/auth/me", "GET", undefined, tokens.accessToken)
        const json = await backendRes.json()
        if (backendRes.ok) {
          return createAuthResponse(json, {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
          })
        }
      }
      return createErrorResponse("Session expired", 401)
    }

    const json = await backendRes.json()

    if (!backendRes.ok) {
      return createErrorResponse(
        json.message ?? json.error ?? "Session expired",
        401,
      )
    }

    return createAuthResponse(json)
  } catch (err) {
    return createErrorResponse(
      err instanceof Error ? err.message : "Internal server error",
      500,
    )
  }
}
