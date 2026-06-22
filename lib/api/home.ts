import type { ApiResponse, HomeData } from "@/lib/types"

export function getHomeData(): Promise<ApiResponse<HomeData>> {
  return fetch("/api/backend/home")
    .then(r => r.json())
}
