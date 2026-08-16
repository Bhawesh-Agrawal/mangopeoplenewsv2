"use client"

import { useState, useEffect, type ReactNode } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, FileText, Users, Mail,
  Settings, ChevronLeft, ChevronRight,
  Menu, X, LogOut, Shield, PenSquare,
  Tag, ExternalLink, ClipboardList, Layout, BarChart3,
  BookOpen, Video, Search, Server,
} from "lucide-react"
import { useAuth } from "@/lib/auth/AuthContext"
import { AdminProvider } from "@/lib/admin/AdminContext"
import { getReviewQueue } from "@/lib/api/articles"

interface NavItem {
  to:      string
  icon:    React.ElementType
  label:   string
  minRole: "author" | "editor" | "super_admin"
  badge?:  number
}

const NAV_ITEMS: NavItem[] = [
  { to: "/admin/dashboard",  icon: LayoutDashboard, label: "Dashboard",     minRole: "editor"      },
  { to: "/admin/analytics",  icon: BarChart3,       label: "Analytics",     minRole: "editor"      },
  { to: "/admin/search-console", icon: Search,      label: "Search Console", minRole: "editor"    },
  { to: "/admin/operations", icon: Server,          label: "Operations",    minRole: "editor"      },
  { to: "/admin/articles",      icon: FileText,        label: "Articles",      minRole: "editor"      },
  { to: "/admin/videos",      icon: Video,        label: "Videos",      minRole: "editor"      },
  { to: "/admin/mango-bites", icon: BookOpen, label: "Mango Bite", minRole: "editor" },
  { to: "/admin/homepage",      icon: Layout,          label: "Homepage",      minRole: "editor"      },
  { to: "/admin/review",     icon: ClipboardList,   label: "Review Queue",  minRole: "super_admin" },
  { to: "/admin/categories", icon: Tag,             label: "Categories",    minRole: "super_admin" },
  { to: "/admin/users",      icon: Users,           label: "Users",         minRole: "super_admin" },
  { to: "/admin/newsletter", icon: Mail,            label: "Newsletter",    minRole: "super_admin" },
  { to: "/admin/settings",   icon: Settings,        label: "Settings",      minRole: "super_admin" },
  { to: "/admin/editor",     icon: PenSquare,       label: "My Articles",   minRole: "author"      },
]

const ROLE_WEIGHT: Record<string, number> = {
  reader: 0, author: 1, editor: 2, super_admin: 3,
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const pathname = usePathname()

  const [collapsed,  setCollapsed]  = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [reviewCount, setReviewCount] = useState(0)

  useEffect(() => { setMobileOpen(false) }, [pathname])

  useEffect(() => {
    if (user?.role !== "super_admin") return
    const fetch = () =>
      getReviewQueue()
        .then(r => setReviewCount((r.data ?? []).length))
        .catch(() => {})
    fetch()
    const t = setInterval(fetch, 60_000)
    return () => clearInterval(t)
  }, [user?.role])

  const userWeight = ROLE_WEIGHT[user?.role ?? "reader"]
  const visibleItems = NAV_ITEMS.filter(item => userWeight >= ROLE_WEIGHT[item.minRole])

  const isActive = (to: string) =>
    to === "/admin/dashboard"
      ? pathname === to
      : pathname.startsWith(to)

  return (
    <AdminProvider>
      <div className="flex min-h-screen" style={{ background: "var(--bg)" }}>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 md:hidden"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
            onClick={() => setMobileOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "w-16" : "w-60"}`}
          style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2 px-3 h-16 flex-shrink-0" style={{ borderBottom: "1px solid var(--border)" }}>
            <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center">
              <Image src="/logo.png" alt="MPN" width={32} height={32}
                className="h-8 w-auto rounded-lg" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold truncate leading-tight font-[family-name:var(--font-plus-jakarta)]" style={{ color: "var(--text-primary)" }}>
                  Mango People News
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                  {user?.role === "super_admin" ? "Super Admin" : user?.role === "editor" ? "Editor" : "Author"}
                </p>
              </div>
            )}
          </div>

          <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
            {visibleItems.map(({ to, icon: Icon, label, minRole }) => {
              const active = isActive(to)
              const isSuperOnly = minRole === "super_admin"
              const showBadge = to === "/admin/review" && reviewCount > 0
              return (
                <Link
                  key={to}
                  href={to}
                  title={collapsed ? label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group relative ${collapsed ? "justify-center" : ""}`}
                  style={{
                    background: active ? "var(--accent-light)" : "transparent",
                    color: active ? "var(--accent)" : "var(--text-secondary)",
                  }}
                >
                  <Icon size={17} strokeWidth={active ? 2.2 : 1.8} className="flex-shrink-0" />
                  {!collapsed && <span className="text-sm font-medium truncate flex-1">{label}</span>}
                  {!collapsed && showBadge && (
                    <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: "var(--breaking)", color: "#fff" }}>
                      {reviewCount}
                    </span>
                  )}
                  {collapsed && showBadge && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                      style={{ background: "var(--breaking)" }} />
                  )}
                  {!collapsed && isSuperOnly && !showBadge && (
                    <Shield size={10} className="ml-auto flex-shrink-0 opacity-30" />
                  )}
                  {collapsed && (
                    <span className="absolute left-full ml-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg"
                      style={{ background: "var(--text-primary)", color: "var(--bg)" }}>
                      {label}{showBadge && ` (${reviewCount})`}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="flex-shrink-0 p-3 space-y-2" style={{ borderTop: "1px solid var(--border)" }}>
            {!collapsed && (
              <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl"
                style={{ background: "var(--bg-subtle)" }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 overflow-hidden"
                  style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                  {user?.avatar_url
                    ? <Image src={user.avatar_url} alt="" className="w-full h-full object-cover" width={28} height={28} unoptimized sizes="28px" />
                    : user?.full_name?.charAt(0)?.toUpperCase()
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate leading-tight" style={{ color: "var(--text-primary)" }}>
                    {user?.full_name}
                  </p>
                  <p className="text-[10px] truncate leading-tight mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {user?.email}
                  </p>
                </div>
              </div>
            )}

            {!collapsed ? (
              <button onClick={logout}
                className="flex items-center gap-2 w-full px-2.5 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-80"
                style={{ background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}>
                <LogOut size={13} /> Sign out
              </button>
            ) : (
              <button onClick={logout}
                className="flex items-center justify-center w-full py-2 rounded-xl transition-opacity hover:opacity-80"
                style={{ color: "var(--breaking)" }} title="Sign out">
                <LogOut size={15} />
              </button>
            )}

            <button onClick={() => setCollapsed(v => !v)}
              className="hidden md:flex w-full items-center justify-center gap-2 py-1.5 rounded-xl text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-muted)" }}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /><span>Collapse</span></>}
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 h-16 flex-shrink-0"
            style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)" }}>
            <button className="md:hidden p-2 rounded-xl transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-secondary)" }}
              onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <span className="text-sm font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              {visibleItems.find(i => isActive(i.to))?.label ?? "Admin"}
            </span>

            <div className="flex items-center gap-2">
              <Link href="/"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                View site →
              </Link>
              <Link href="/"
                className="sm:hidden flex items-center justify-center w-8 h-8 rounded-xl transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)", border: "1px solid var(--border)" }}
                aria-label="View site">
                <ExternalLink size={15} />
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6">
            {children}
          </main>
        </div>
      </div>
    </AdminProvider>
  )
}
