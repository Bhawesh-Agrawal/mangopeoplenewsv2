import {
  REFRESH_COOKIE_NAME,
  proxyToBackend,
  createAuthResponse,
  createErrorResponse,
  extractRefreshToken,
  getCookieValue,
  clearAuthResponse,
} from "@/lib/api/auth-helpers"

export async function POST(request: Request) {
  const refreshTokenValue = getCookieValue(request, REFRESH_COOKIE_NAME)

  if (!refreshTokenValue) {
    return createErrorResponse("No refresh token", 401)
  }

  try {
    const backendRes = await proxyToBackend("/auth/refresh", "POST", {
      refreshToken: refreshTokenValue,
    })
    const json = await backendRes.json()

    if (!backendRes.ok) {
      return clearAuthResponse(json)
    }

    const accessToken = json?.data?.accessToken
    if (!accessToken) {
      return clearAuthResponse()
    }

    const newRefreshToken = extractRefreshToken(backendRes)
    return createAuthResponse(json, { accessToken, refreshToken: newRefreshToken })
  } catch (err) {
    return createErrorResponse(
      err instanceof Error ? err.message : "Internal server error",
      500,
    )
  }
}
