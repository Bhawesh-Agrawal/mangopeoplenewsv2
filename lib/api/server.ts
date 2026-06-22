import "server-only"
import type { ApiResponse } from "@/lib/types"
import { COOKIE_NAME, getBackendUrl } from "@/lib/api/auth-helpers"

async function serverFetch<T>(
  path: string,
  options?: {
    revalidate?: number
    tags?: string[]
    token?: string
  },
): Promise<ApiResponse<T>> {
  const baseUrl = getBackendUrl()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }
  if (options?.token) {
    headers["Authorization"] = `Bearer ${options.token}`
  }

  const res = await fetch(`${baseUrl}${path}`, {
    headers,
    next: {
      revalidate: options?.revalidate,
      tags: options?.tags,
    },
  })

  const json = await res.json().catch(() => ({
    success: false,
    message: `Server error: ${res.status}`,
  })) as ApiResponse<T>

  return json
}

export async function apiFetch<T>(
  path: string,
  options?: { revalidate?: number; tags?: string[] },
): Promise<ApiResponse<T>> {
  return serverFetch<T>(path, options)
}

export async function apiFetchAuth<T>(
  path: string,
  options?: { revalidate?: number; tags?: string[] },
): Promise<ApiResponse<T>> {
  const { cookies } = await import("next/headers")
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value
  return serverFetch<T>(path, { ...options, token })
}
