import type { Category, ApiResponse } from "@/lib/types"

async function apiFetch<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`/api/backend${input}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })
  return res.json()
}

export function getCategories(): Promise<ApiResponse<Category[]>> {
  return apiFetch("/categories")
}

export function createCategory(
  category: { name: string; color?: string; sort_order?: number },
): Promise<ApiResponse<Category>> {
  return apiFetch("/categories", {
    method: "POST",
    body: JSON.stringify(category),
  })
}

export function updateCategory(
  id: string,
  updates: { name?: string; color?: string; sort_order?: number; is_active?: boolean },
): Promise<ApiResponse<Category>> {
  return apiFetch(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  })
}

export function deleteCategory(id: string): Promise<ApiResponse<{ message: string }>> {
  return apiFetch(`/categories/${id}`, { method: "DELETE" })
}
