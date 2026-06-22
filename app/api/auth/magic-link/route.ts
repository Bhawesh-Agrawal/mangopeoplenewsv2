import { NextResponse } from "next/server"
import {
  proxyToBackend,
  createAuthResponse,
  createErrorResponse,
  extractRefreshToken,
} from "@/lib/api/auth-helpers"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, email, token } = body

    if (!action || (action !== "request" && action !== "verify")) {
      return createErrorResponse(
        "Invalid action. Use 'request' or 'verify'.",
        400,
      )
    }

    if (action === "request") {
      if (!email) return createErrorResponse("Missing email", 400)
      const backendRes = await proxyToBackend("/auth/magic-link/request", "POST", {
        email,
      })
      const json = await backendRes.json()
      if (!backendRes.ok) {
        return createErrorResponse(
          json.message ?? "Request failed",
          backendRes.status,
        )
      }
      return createAuthResponse(json, { status: backendRes.status })
    }

    if (action === "verify") {
      if (!token) return createErrorResponse("Missing token", 400)
      const backendRes = await proxyToBackend("/auth/magic-link/verify", "POST", {
        token,
      })
      const json = await backendRes.json()
      if (!backendRes.ok) {
        return createErrorResponse(
          json.message ?? "Verification failed",
          backendRes.status,
        )
      }
      const accessToken = json?.data?.accessToken
      const refreshToken = extractRefreshToken(backendRes)
      return createAuthResponse(json, { accessToken, refreshToken, status: backendRes.status })
    }

    return createErrorResponse("Invalid action", 400)
  } catch (err) {
    return createErrorResponse(
      err instanceof Error ? err.message : "Internal server error",
      500,
    )
  }
}
