import {
  clearAuthResponse,
  proxyToBackend,
  createErrorResponse,
} from "@/lib/api/auth-helpers"

export async function POST() {
  try {
    await proxyToBackend("/auth/logout", "POST")
  } catch {
    // Backend logout is best-effort — clear cookie regardless
  }
  return clearAuthResponse({ success: true })
}
