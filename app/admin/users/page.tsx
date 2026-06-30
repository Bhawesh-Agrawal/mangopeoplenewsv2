"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Search, X, CheckCircle2, XCircle, Clock, ChevronDown } from "lucide-react"
import { useAdmin, type AdminUser } from "@/lib/admin/AdminContext"
import { timeAgo } from "@/lib/utils"

const ROLES = ["all", "reader", "author", "editor", "super_admin"]
const LIMIT = 25

const ROLE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  reader:      { label: "Reader",      color: "var(--text-muted)", bg: "var(--bg-subtle)" },
  author:      { label: "Author",      color: "#2563eb",           bg: "rgba(37,99,235,0.08)" },
  editor:      { label: "Editor",      color: "#7c3aed",           bg: "rgba(124,58,237,0.08)" },
  super_admin: { label: "Super Admin", color: "var(--accent)",     bg: "var(--accent-light)" },
}

const STATUS_CONFIG: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  active:               { icon: CheckCircle2, color: "#16a34a", label: "Active" },
  suspended:            { icon: XCircle,      color: "#dc2626", label: "Suspended" },
  pending_verification: { icon: Clock,        color: "#ca8a04", label: "Unverified" },
}

function RoleSelect({ value, onChange, disabled }: { value: string; onChange: (role: string) => void; disabled: boolean }) {
  const config = ROLE_CONFIG[value] ?? ROLE_CONFIG.reader
  return (
    <div className="relative inline-flex items-center">
      <select value={value} onChange={e => onChange(e.target.value)} disabled={disabled}
        className="appearance-none pl-2.5 pr-6 py-1 rounded-lg text-xs font-semibold cursor-pointer outline-none border-0 disabled:cursor-not-allowed"
        style={{ background: config.bg, color: config.color }}>
        {["reader", "author", "editor", "super_admin"].map(r => (
          <option key={r} value={r}>{r === "super_admin" ? "Super Admin" : r.charAt(0).toUpperCase() + r.slice(1)}</option>
        ))}
      </select>
      <ChevronDown size={10} className="absolute right-1.5 pointer-events-none" style={{ color: config.color }} />
    </div>
  )
}

export default function AdminUsers() {
  const { users, usersLoading, usersError, fetchUsers, updateUserRole, updateUserStatus } = useAdmin()

  const [allUsers, setAllUsers] = useState<AdminUser[]>([])
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [mutating, setMutating] = useState<string | null>(null)
  const [mutateError, setMutateError] = useState<string | null>(null)

  useEffect(() => { fetchUsers({ page: 1, limit: 999 }) }, [])
  useEffect(() => { if (users.length > 0) setAllUsers(users) }, [users])
  useEffect(() => { setPage(1) }, [search, roleFilter])

  const filtered = allUsers.filter(u => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter
    const matchesSearch = !search ||
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
    return matchesRole && matchesSearch
  })

  const totalPages = Math.ceil(filtered.length / LIMIT)
  const visibleUsers = filtered.slice((page - 1) * LIMIT, page * LIMIT)

  const handleRoleChange = async (userId: string, newRole: string) => {
    setMutating(userId); setMutateError(null)
    try { await updateUserRole(userId, newRole); setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole as AdminUser["role"] } : u)) }
    catch (err: any) { setMutateError(err?.message ?? "Could not update role.") }
    finally { setMutating(null) }
  }

  const handleStatusToggle = async (user: AdminUser) => {
    const newStatus = user.status === "suspended" ? "active" : "suspended"
    setMutating(user.id); setMutateError(null)
    try { await updateUserStatus(user.id, newStatus); setAllUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus } : u)) }
    catch (err: any) { setMutateError(err?.message ?? "Could not update status.") }
    finally { setMutating(null) }
  }

  return (
    <div className="space-y-6" style={{ maxWidth: "1440px" }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Users</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            {allUsers.length} total users{filtered.length !== allUsers.length && <span> {"\u00B7"} {filtered.length} matching</span>}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl px-3" style={{ height: "40px", background: "var(--bg-surface)", border: "1px solid var(--border)", minWidth: "220px" }}>
          <Search size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email\u2026" className="flex-1 text-sm outline-none bg-transparent" style={{ color: "var(--text-primary)" }} />
          {search && <button onClick={() => setSearch("")} style={{ color: "var(--text-muted)" }}><X size={13} /></button>}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl flex-wrap" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
          {ROLES.map(r => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all"
              style={{ background: roleFilter === r ? "var(--text-primary)" : "transparent", color: roleFilter === r ? "var(--bg)" : "var(--text-muted)" }}>
              {r === "super_admin" ? "Super Admin" : r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {(usersError || mutateError) && (
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}>
          {usersError ?? mutateError}
        </div>
      )}

      <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)", background: "var(--bg-surface)" }}>
        {usersLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex gap-4 items-center animate-pulse">
                <div className="skeleton w-9 h-9 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-1.5"><div className="skeleton h-3 w-32 rounded" /><div className="skeleton h-3 w-48 rounded" /></div>
                <div className="skeleton w-20 h-6 rounded-lg" /><div className="skeleton w-24 h-6 rounded-lg" />
              </div>
            ))}
          </div>
        ) : visibleUsers.length === 0 ? (
          <div className="text-center py-16"><p className="text-4xl mb-3">{"\uD83D\uDC65"}</p><p className="text-sm" style={{ color: "var(--text-muted)" }}>{allUsers.length === 0 ? "No users found." : "No users match your search."}</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
                  {["User", "Role", "Status", "Auth", "Joined", "Last login", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((u, i) => {
                  const sc = STATUS_CONFIG[u.status] ?? STATUS_CONFIG.active
                  const StatusIcon = sc.icon
                  const isMutating = mutating === u.id
                  return (
                    <tr key={u.id} className="transition-colors hover:bg-[var(--bg-subtle)]" style={{ borderBottom: i < visibleUsers.length - 1 ? "1px solid var(--border)" : "none", opacity: isMutating ? 0.5 : 1 }}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 overflow-hidden" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                            {u.avatar_url ? <Image src={u.avatar_url} alt="" className="w-full h-full object-cover" width={32} height={32} unoptimized sizes="32px" /> : u.full_name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate max-w-[160px]" style={{ color: "var(--text-primary)" }}>{u.full_name}</p>
                            <p className="text-xs truncate max-w-[160px]" style={{ color: "var(--text-muted)" }}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><RoleSelect value={u.role} onChange={role => handleRoleChange(u.id, role)} disabled={isMutating} /></td>
                      <td className="px-4 py-3"><span className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap" style={{ color: sc.color }}><StatusIcon size={12} />{sc.label}</span></td>
                      <td className="px-4 py-3 text-xs capitalize whitespace-nowrap" style={{ color: "var(--text-muted)" }}>{u.auth_provider?.replace("_", " ")}</td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}>{new Date(u.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" })}</td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}>{u.last_login_at ? timeAgo(u.last_login_at) : "Never"}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleStatusToggle(u)} disabled={isMutating}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-40 whitespace-nowrap"
                          style={u.status === "suspended"
                            ? { background: "rgba(22,163,74,0.08)", color: "#16a34a", border: "1px solid rgba(22,163,74,0.2)" }
                            : { background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }
                          }>{u.status === "suspended" ? "Activate" : "Suspend"}</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Page {page} of {totalPages} {"\u00B7"} {filtered.length} users</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 hover:opacity-70"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>Previous</button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 hover:opacity-70"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>Next</button>
          </div>
        </div>
      )}
    </div>
  )
}
