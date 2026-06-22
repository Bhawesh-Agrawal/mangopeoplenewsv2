"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react"
import type { Category } from "@/lib/types"

interface CategoriesContextValue {
  categories: Category[]
  loading: boolean
}

const CategoriesContext = createContext<CategoriesContextValue | null>(null)

export function CategoriesProvider({
  children,
  initialCategories,
}: {
  children: ReactNode
  initialCategories?: Category[]
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories ?? [])
  const [loading, setLoading] = useState(!initialCategories)

  useEffect(() => {
    if (initialCategories) return
    fetch("/api/backend/categories")
      .then(r => r.json())
      .then(json => {
        if (json.success) setCategories(json.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [initialCategories])

  return (
    <CategoriesContext.Provider value={{ categories, loading }}>
      {children}
    </CategoriesContext.Provider>
  )
}

export function useCategories(): CategoriesContextValue {
  const ctx = useContext(CategoriesContext)
  if (!ctx) throw new Error("useCategories must be used within a CategoriesProvider")
  return ctx
}
