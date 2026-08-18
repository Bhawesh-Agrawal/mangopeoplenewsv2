"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import {
  Sun, Moon, Menu, X,
  Home, TrendingUp, Bookmark, BarChart2, Film, Video,
  ChevronRight, ChevronDown, Settings,
  Search, LogIn, UserPlus,
} from "lucide-react"
import { useTheme } from "@/lib/theme/ThemeProvider"
import { useAuth } from "@/lib/auth/AuthContext"
import { useCategories } from "@/lib/categories/CategoriesProvider"
import { getArticles } from "@/lib/api/articles"
import type { Article, User } from "@/lib/types"
import { cloudinaryCropUrl, cloudinaryUrl, timeAgo } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"
import { useFocusTrap } from "@/hooks/useFocusTrap"
import dynamic from "next/dynamic"

const SearchOverlay = dynamic(() => import("@/components/ui/SearchOverlay"), { ssr: false })

type NavSlot =
  | { kind: "link"; to: string; icon: React.ElementType; label: string }
  | { kind: "search"; icon: React.ElementType; label: string }

const BOTTOM_NAV: NavSlot[] = [
  { kind: "link", to: "/", icon: Home, label: "Home" },
  { kind: "link", to: "/mango-bites", icon: Film, label: "Mango Bite" },
  { kind: "search", icon: Search, label: "Search" },
  { kind: "link", to: "/videos", icon: Video, label: "Mango Lens" },
  { kind: "link", to: "/saved", icon: Bookmark, label: "Saved" },
]

function DesktopUserMenu({ user }: { user: User }) {
  const { logout } = useAuth()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
      setOpen(false)
      router.push("/")
    } finally {
      setLoggingOut(false)
    }
  }

  // Click-outside + Escape handling, scoped to this component (no global stopPropagation hack)
  useEffect(() => {
    if (!open) return
    const handlePointer = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("mousedown", handlePointer)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("mousedown", handlePointer)
      document.removeEventListener("keydown", handleKey)
    }
  }, [open])

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={triggerRef}
        onClick={() => setOpen(v => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 h-9 px-3 rounded-lg transition-colors duration-150 hover:bg-(--bg-hover,var(--bg-subtle)) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
        style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
      >
        <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden"
          style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
          {user.avatar_url
            ? <Image src={user.avatar_url} alt="" className="w-full h-full object-cover" width={24} height={24} unoptimized sizes="24px" />
            : user.full_name.charAt(0).toUpperCase()
          }
        </div>
        <span className="text-sm font-semibold max-w-25 truncate" title={user.full_name}>{user.full_name.split(" ")[0]}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
          className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          style={{ color: "var(--text-muted)" }} aria-hidden="true">
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div role="menu" aria-label="Account menu" className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden z-50 animate-fade-in"
          style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
          <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
            <p className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }} title={user.full_name}>{user.full_name}</p>
            <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-muted)" }} title={user.email}>{user.email}</p>
          </div>
          {[
            { to: "/account", label: "My Account" },
            { to: "/saved", label: "Saved Articles" },
          ].map(item => (
            <Link key={item.to} href={item.to} role="menuitem" onClick={() => setOpen(false)}
              className="flex items-center px-4 py-2.5 text-sm transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle)"
              style={{ color: "var(--text-secondary)" }}>
              {item.label}
            </Link>
          ))}
          {(user.role === "editor" || user.role === "super_admin") && (
            <Link href="/admin" role="menuitem" onClick={() => setOpen(false)}
              className="flex items-center px-4 py-2.5 text-sm transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle)"
              style={{ color: "var(--text-secondary)" }}>
              Admin Dashboard
            </Link>
          )}
          <div style={{ borderTop: "1px solid var(--border)" }}>
            <button onClick={handleLogout} role="menuitem" disabled={loggingOut}
              className="w-full flex items-center px-4 py-2.5 text-sm transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle) disabled:opacity-60"
              style={{ color: "var(--breaking)" }}>
              {loggingOut ? "Signing out…" : "Sign Out"}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { user, isLoggedIn, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const categories = useCategories()

  const [menuArticles, setMenuArticles] = useState<Record<string, Article[]>>({})
  const [menuArticlesError, setMenuArticlesError] = useState<Record<string, boolean>>({})
  const [expanded, setExpanded] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [loggingOutMobile, setLoggingOutMobile] = useState(false)
  const lastScrollY = useRef(0)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)

  useFocusTrap(menuOpen, mobileMenuRef, menuButtonRef)

  // Scroll handling: ref instead of state for lastScrollY avoids re-binding the listener every frame
  useEffect(() => {
    let ticking = false
    const fn = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const cur = window.scrollY
        setScrolled(cur > 10)
        lastScrollY.current = cur
        ticking = false
      })
    }
    window.addEventListener("scroll", fn, { passive: true })
    return () => window.removeEventListener("scroll", fn)
  }, [])

  useEffect(() => {
    if (!searchOpen) {
      document.body.style.overflow = menuOpen ? "hidden" : ""
    }
    return () => { if (!searchOpen) document.body.style.overflow = "" }
  }, [menuOpen, searchOpen])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
    setExpanded(null)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener("keydown", handleKey)
    // Move focus into the panel for screen reader / keyboard users
    mobileMenuRef.current?.focus()
    return () => document.removeEventListener("keydown", handleKey)
  }, [menuOpen])

  const handleExpand = useCallback(async (slug: string) => {
    setExpanded(prev => (prev === slug ? null : slug))
    if (menuArticles[slug] || menuArticlesError[slug]) return
    try {
      const res = await getArticles({ category: slug, limit: 3 })
      setMenuArticles(prev => ({ ...prev, [slug]: res.data || [] }))
    } catch {
      setMenuArticlesError(prev => ({ ...prev, [slug]: true }))
    }
  }, [menuArticles, menuArticlesError])

  const handleMobileLogout = async () => {
    setLoggingOutMobile(true)
    try {
      await logout()
      setMenuOpen(false)
      router.push("/")
    } finally {
      setLoggingOutMobile(false)
    }
  }

  const isActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path)

  const catArray = categories.categories

  const isStoriesPage = pathname === "/mango-bites"

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-shadow duration-300 ${scrolled ? "shadow-md" : ""} ${isStoriesPage ? "md:block hidden" : ""}`}
        style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}
      >
        {/* Logo Section */}
        <div className="py-1.5 md:py-2" style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="page-container">
            {/* Mobile: Logo left + actions right */}
            <div className="flex md:hidden items-center justify-between h-[44px] -ml-4 pl-1 overflow-hidden">
              <Link href="/" className="flex items-center min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2" aria-label="Mango People News, go to homepage">
                <img
                  src="/logov2_light.svg"
                  alt="Mango People News"
                  className="block dark:hidden h-[40px] w-full object-contain transition-transform duration-200 motion-reduce:transition-none hover:scale-105"
                />
                <img
                  src="/logov2_dark.svg"
                  alt="Mango People News"
                  className="hidden dark:block h-[40px] w-full object-contain transition-transform duration-200 motion-reduce:transition-none hover:scale-105"
                />
              </Link>
              <div className="flex items-center gap-1.5 pr-2 shrink-0">
                <button onClick={toggleTheme} suppressHydrationWarning
                  className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
                  style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
                  aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
                  {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                </button>
                <button ref={menuButtonRef} onClick={() => setMenuOpen(v => !v)}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-menu-panel"
                  className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
                  style={{
                    background: menuOpen ? "var(--accent)" : "var(--bg-subtle)",
                    border: "1px solid var(--border)",
                    color: menuOpen ? "#fff" : "var(--text-secondary)",
                  }}
                  aria-label={menuOpen ? "Close menu" : "Open menu"}>
                  {menuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
              </div>
            </div>
            {/* Desktop: Centered logo */}
            <div className="hidden md:flex justify-center">
              <Link href="/" className="flex items-center justify-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2" aria-label="Mango People News, go to homepage">
                <img
                  src="/logov2_light.svg"
                  alt="Mango People News"
                  className="block dark:hidden h-[67px] w-[420px] object-contain transition-transform duration-200 motion-reduce:transition-none hover:scale-105"
                />
                <img
                  src="/logov2_dark.svg"
                  alt="Mango People News"
                  className="hidden dark:block h-[67px] w-[420px] object-contain transition-transform duration-200 motion-reduce:transition-none hover:scale-105"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Navbar */}
        <div className="page-container">
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center justify-between h-[48px] gap-4" aria-label="Primary">
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              <Link href="/" aria-current={isActive("/") ? "page" : undefined}
                className="shrink-0 px-3 py-2 text-[13px] font-medium tracking-wide transition-colors duration-150 hover:text-(--accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-1 rounded-sm"
                style={{
                  color: isActive("/") ? "var(--accent)" : "var(--text-secondary)",
                  borderBottom: isActive("/") ? "2px solid var(--accent)" : "2px solid transparent",
                }}>
                Home
              </Link>
              {catArray.map(cat => (
                <Link key={cat.id} href={`/category/${cat.slug}`} aria-current={isActive(`/category/${cat.slug}`) ? "page" : undefined}
                  className="shrink-0 px-3 py-2 text-[13px] font-medium tracking-wide transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 rounded-sm"
                  style={{
                    color: isActive(`/category/${cat.slug}`) ? cat.color : "var(--text-secondary)",
                    borderBottom: isActive(`/category/${cat.slug}`) ? `2px solid ${cat.color}` : "2px solid transparent",
                  }}>
                  {cat.name}
                </Link>
              ))}
              <Link href="/articles"
                className="shrink-0 px-3 py-2 text-[11px] font-bold tracking-wide uppercase hover:opacity-75 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-1 rounded-sm"
                style={{ color: "var(--accent)" }}>
                All News →
              </Link>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button onClick={() => setSearchOpen(true)}
                className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150 hover:text-(--accent) hover:border-(--accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
                style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-muted)" }}
                aria-label="Search">
                <Search size={15} />
              </button>
              <Link href="/mango-bites"
                className="h-8 flex items-center gap-1.5 px-3 rounded-lg text-[13px] font-semibold transition-colors duration-150 hover:text-(--accent) hover:border-(--accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
                style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-muted)" }}
                aria-label="Mango Bite">
                <Film size={14} />
                <span>Mango Bite</span>
              </Link>
              <Link href="/videos"
                className="h-8 flex items-center gap-1.5 px-3 rounded-lg text-[13px] font-semibold transition-colors duration-150 hover:text-(--accent) hover:border-(--accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
                style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-muted)" }}
                aria-label="Mango Lens">
                <Video size={14} />
                <span>Mango Lens</span>
              </Link>
              <button onClick={toggleTheme} suppressHydrationWarning
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150 hover:border-(--accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2"
                style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              {isLoggedIn && user ? (
                <DesktopUserMenu user={user} />
              ) : (
                <>
                  <Link href="/newsletter" className="btn-accent text-sm h-8 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2">Subscribe</Link>
                  <Link href="/login" className="btn-ghost text-sm h-8 px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2">Login</Link>
                </>
              )}
            </div>
          </nav>
        </div>

        {/* Mobile Category Tabs */}
        <div className="md:hidden" style={{ borderTop: "1px solid var(--border)" }}>
          <div className="overflow-x-auto scrollbar-none">
            <div className="flex items-center px-4 gap-1 scrollbar-none">
              <Link href="/" aria-current={isActive("/") ? "page" : undefined}
                className="shrink-0 px-2 py-2.5 text-[12px] font-medium tracking-wide transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) rounded-sm"
                style={{
                  color: isActive("/") ? "var(--accent)" : "var(--text-secondary)",
                  borderBottom: isActive("/") ? "2px solid var(--accent)" : "2px solid transparent",
                }}>
                Home
              </Link>
              {catArray.map(cat => (
                <Link key={cat.id} href={`/category/${cat.slug}`} aria-current={isActive(`/category/${cat.slug}`) ? "page" : undefined}
                  className="shrink-0 px-2 py-2.5 text-[12px] font-medium tracking-wide transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 rounded-sm"
                  style={{
                    color: isActive(`/category/${cat.slug}`) ? cat.color : "var(--text-secondary)",
                    borderBottom: isActive(`/category/${cat.slug}`) ? `2px solid ${cat.color}` : "2px solid transparent",
                  }}>
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

      </header>

      {menuOpen && (
        <div
          id="mobile-menu-panel"
          ref={mobileMenuRef}
          tabIndex={-1}
          className="md:hidden fixed inset-0 z-50 flex flex-col animate-fade-in motion-reduce:animate-none"
          style={{ background: "var(--bg-surface)" }}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <div className="flex items-center justify-between px-4 h-16 shrink-0" style={{ borderBottom: "1px solid var(--border)" }}>
            <span className="text-xs font-bold tracking-[0.08em] uppercase" style={{ color: "var(--text-muted)" }}>Menu</span>
            <button onClick={() => { setMenuOpen(false); menuButtonRef.current?.focus() }}
              className="w-9 h-9 flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
              style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
              aria-label="Close menu">
              <X size={18} />
            </button>
          </div>

          <div className="shrink-0 px-4 py-4" style={{ borderBottom: "2px solid var(--border)" }}>
            {isLoggedIn && user ? (
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-lg font-bold overflow-hidden"
                  style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                  {user.avatar_url
                    ? <Image src={user.avatar_url} className="w-full h-full object-cover" alt="" width={44} height={44} unoptimized sizes="44px" />
                    : user.full_name.charAt(0).toUpperCase()
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }} title={user.full_name}>{user.full_name}</p>
                  <Link href="/account" className="text-xs font-semibold focus-visible:outline-none focus-visible:underline" style={{ color: "var(--accent)" }}
                    onClick={() => setMenuOpen(false)}>View profile →</Link>
                </div>
                <Link href="/settings" onClick={() => setMenuOpen(false)}
                  className="w-9 h-9 flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
                  style={{ background: "var(--bg-subtle)", color: "var(--text-secondary)" }}
                  aria-label="Settings">
                  <Settings size={16} />
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                  Sign in to save articles, get personalised news and more.
                </p>
                <div className="flex gap-2.5 pt-1">
                  <Link href="/login" onClick={() => setMenuOpen(false)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold btn-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2">
                    <LogIn size={15} /> Login
                  </Link>
                  <Link href="/register" onClick={() => setMenuOpen(false)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold btn-ghost focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2">
                    <UserPlus size={15} /> Register
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain">
            <div className="px-4 pt-4 pb-2">
              <span className="text-[10px] font-bold tracking-[0.08em] uppercase" style={{ color: "var(--text-faint)" }}>Sections</span>
            </div>

            <Link href="/" onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle) group"
              style={{ borderBottom: "1px solid var(--border-muted)" }}>
              <span className="text-2xl font-bold tracking-tight uppercase group-hover:text-(--accent) transition-colors"
                style={{ color: "var(--text-primary)" }}>Home</span>
              <ChevronRight size={15} style={{ color: "var(--text-faint)" }} aria-hidden="true" />
            </Link>

            {catArray.map((cat, i) => (
              <div key={cat.id} style={{ borderBottom: i < catArray.length - 1 ? "1px solid var(--border-muted)" : "none" }}>
                <button onClick={() => handleExpand(cat.slug)}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle)"
                  aria-expanded={expanded === cat.slug}
                  aria-controls={`cat-panel-${cat.slug}`}>
                  <span className="text-2xl font-bold tracking-tight uppercase transition-colors"
                    style={{ color: expanded === cat.slug ? cat.color : "var(--text-primary)" }}>
                    {cat.name}
                  </span>
                  <ChevronDown size={16} className="shrink-0 transition-transform duration-200 motion-reduce:transition-none"
                    style={{ color: "var(--text-faint)", transform: expanded === cat.slug ? "rotate(180deg)" : "rotate(0deg)" }} aria-hidden="true" />
                </button>

                {expanded === cat.slug && (
                  <div id={`cat-panel-${cat.slug}`} className="px-4 pb-3 animate-fade-in motion-reduce:animate-none" style={{ background: "var(--bg-subtle)" }}>
                    {!menuArticles[cat.slug] && !menuArticlesError[cat.slug] && (
                      <div className="space-y-3 pt-3" aria-live="polite" aria-busy="true">
                        <span className="sr-only">Loading articles…</span>
                        {[1, 2, 3].map(n => (
                          <div key={n} className="flex gap-3 items-start">
                            <div className="skeleton w-14 h-14 rounded-md shrink-0" />
                            <div className="flex-1 space-y-2 pt-1">
                              <div className="skeleton h-3 w-full rounded" />
                              <div className="skeleton h-3 w-3/4 rounded" />
                              <div className="skeleton h-2.5 w-1/3 rounded" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {menuArticlesError[cat.slug] && (
                      <div className="py-4 text-center">
                        <p className="text-sm mb-2" style={{ color: "var(--text-muted)" }}>Couldn't load articles.</p>
                        <button
                          onClick={() => { setMenuArticlesError(prev => ({ ...prev, [cat.slug]: false })); handleExpand(cat.slug) }}
                          className="text-xs font-bold uppercase tracking-wide hover:opacity-75 focus-visible:outline-none focus-visible:underline"
                          style={{ color: "var(--accent)" }}>
                          Try again
                        </button>
                      </div>
                    )}
                    {menuArticles[cat.slug]?.length === 0 && (
                      <p className="text-sm py-4 text-center" style={{ color: "var(--text-muted)" }}>No articles yet.</p>
                    )}
                    {menuArticles[cat.slug]?.map((article, idx) => (
                      <Link key={article.id} href={`/article/${article.slug}`} onClick={() => setMenuOpen(false)}
                        className="flex gap-3 py-3 group focus-visible:outline-none focus-visible:bg-(--bg-surface) rounded-md"
                        style={{ borderBottom: idx < menuArticles[cat.slug].length - 1 ? "1px solid var(--border-muted)" : "none" }}>
                        {article.cover_image && (
                          <div className="w-14 rounded-md shrink-0 overflow-hidden" style={{ aspectRatio: "16/9" }}>
                            <ArticleCoverImage
                              src={article.cover_image}
                              alt=""
                              crop={article.cover_crop ?? null}
                              cloudW={112}
                              cloudH={63}
                              noHover
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 pt-0.5">
                          <p className="text-sm font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-(--accent)"
                            style={{ color: "var(--text-primary)" }}>{article.title}</p>
                          <p className="text-xs mt-1.5" style={{ color: "var(--text-muted)" }}>
                            {timeAgo(article.published_at)}
                            {article.reading_time && <span className="ml-2">· {article.reading_time} min read</span>}
                          </p>
                        </div>
                      </Link>
                    ))}
                    {menuArticles[cat.slug] && (
                      <Link href={`/category/${cat.slug}`} onClick={() => setMenuOpen(false)}
                        className="inline-flex items-center gap-10 mt-3 text-xs font-bold tracking-wide uppercase hover:opacity-75 transition-opacity focus-visible:outline-none focus-visible:underline"
                        style={{ color: cat.color }}>
                        See all {cat.name} <ChevronRight size={11} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ))}

            <Link href="/articles" onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle)"
              style={{ borderTop: "2px solid var(--border)" }}>
              <span className="text-2xl font-bold tracking-tight uppercase" style={{ color: "var(--accent)" }}>All News</span>
              <ChevronRight size={15} style={{ color: "var(--accent)" }} aria-hidden="true" />
            </Link>

            <Link href="/mango-bites" onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle)"
              style={{ borderTop: "1px solid var(--border)" }}>
              <span className="text-2xl font-bold tracking-tight uppercase" style={{ color: "var(--text-primary)" }}>Mango Bite</span>
              <ChevronRight size={15} style={{ color: "var(--text-faint)" }} aria-hidden="true" />
            </Link>

            <Link href="/videos" onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle)"
              style={{ borderTop: "1px solid var(--border)" }}>
              <span className="text-2xl font-bold tracking-tight uppercase" style={{ color: "var(--text-primary)" }}>Mango Lens</span>
              <ChevronRight size={15} style={{ color: "var(--text-faint)" }} aria-hidden="true" />
            </Link>

            {isLoggedIn && (
              <button onClick={handleMobileLogout} disabled={loggingOutMobile}
                className="w-full flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-(--bg-subtle) focus-visible:outline-none focus-visible:bg-(--bg-subtle) disabled:opacity-60"
                style={{ borderTop: "1px solid var(--border)" }}>
                <span className="text-2xl font-bold tracking-tight uppercase" style={{ color: "var(--breaking)" }}>
                  {loggingOutMobile ? "Signing out…" : "Sign Out"}
                </span>
                <ChevronRight size={15} style={{ color: "var(--breaking)" }} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      <nav
        className={`md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around rounded-none px-2 pb-[max(6px,env(safe-area-inset-bottom))] pt-1 transition-all duration-300 motion-reduce:transition-none ${menuOpen ? "opacity-0 pointer-events-none translate-y-full" : "opacity-100 pointer-events-auto translate-y-0"}`}
        style={{
          background: theme === "dark" ? "rgba(22,27,34,0.96)" : "rgba(255,255,255,0.96)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          borderTop: "1px solid var(--border)",
          boxShadow: "0 -2px 12px rgba(0,0,0,0.06)",
          willChange: "transform",
        }}
        aria-label="Primary"
        aria-hidden={menuOpen}>
        {BOTTOM_NAV.map(slot => {
          if (slot.kind === "search") {
            return (
              <button key="search" onClick={() => setSearchOpen(true)}
                className="flex items-center justify-center mx-1 rounded-xl transition-transform duration-150 active:scale-90 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
                style={{ width: "48px", height: "44px", background: "var(--accent)", color: "#ffffff", boxShadow: "0 2px 12px rgba(200,130,10,0.40)" }}
                aria-label="Search">
                <Search size={20} strokeWidth={2.2} />
              </button>
            )
          }
          const { to, icon: Icon, label } = slot
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to)
          return (
            <Link key={to} href={to} aria-current={active ? "page" : undefined}
              className="relative flex-1 mx-1 min-w-10 h-[44px] rounded-xl transition-colors duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
              style={{ background: active ? "var(--accent-light)" : "transparent", color: active ? "var(--accent)" : "var(--text-muted)" }}
              aria-label={label}>
              <span className="absolute inset-x-0 top-1.5 flex justify-center">
                <Icon size={18} strokeWidth={active ? 2.5 : 1.8} aria-hidden="true" />
              </span>
              <span className="absolute inset-x-0 bottom-1 flex justify-center overflow-hidden">
                <span className="text-[9px] font-bold tracking-wide leading-none whitespace-pre-line"
                  style={{ color: active ? "var(--accent)" : "var(--text-muted)" }}>{label}</span>
              </span>
            </Link>
          )
        })}
      </nav>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}