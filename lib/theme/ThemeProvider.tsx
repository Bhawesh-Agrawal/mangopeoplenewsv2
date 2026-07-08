"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"

const THEME_COOKIE = "mpn_theme"
const DARK_CLASS = "dark"

interface ThemeContextValue {
  theme: "light" | "dark"
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function getInitialTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light"
  const stored = document.cookie
    .split("; ")
    .find(r => r.startsWith(`${THEME_COOKIE}=`))
    ?.split("=")[1] as "light" | "dark" | undefined
  if (stored === "light" || stored === "dark") return stored
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function ThemeProvider({ children, initialTheme }: { children: ReactNode; initialTheme?: "light" | "dark" }) {
  const [theme, setTheme] = useState<"light" | "dark">(() => initialTheme ?? "light")

  useEffect(() => {
    if (initialTheme) return
    const actual = getInitialTheme()
    if (actual !== theme) setTheme(actual)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (theme === "dark") {
      root.classList.add(DARK_CLASS)
    } else {
      root.classList.remove(DARK_CLASS)
    }
    document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax`
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"))
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider")
  return ctx
}
