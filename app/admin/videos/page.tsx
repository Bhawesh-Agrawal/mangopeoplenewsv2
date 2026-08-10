"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import Link from "next/link"
import {
  Search, X, Eye, Heart, ExternalLink, Video, Play,
  Edit2, Trash2, ChevronUp, ChevronDown, Plus,
  AlertTriangle,
} from "lucide-react"
import { getVideoArticles, deleteVideoArticle, updateVideoSortOrder } from "@/lib/api/videos"
import { useCategories } from "@/lib/categories/CategoriesProvider"
import { formatCount, timeAgo } from "@/lib/utils"
import type { VideoArticle } from "@/lib/types"

const STATUSES = ["all", "published", "draft", "archived"]
const LIMIT = 20

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; color: string; bg: string }> = {
    published: { label: "Published", color: "#16a34a", bg: "rgba(22,163,74,0.08)" },
    draft:     { label: "Draft",     color: "#ca8a04", bg: "rgba(202,138,4,0.08)" },
    archived:  { label: "Archived",  color: "#6b7280", bg: "rgba(107,114,128,0.08)" },
    review:    { label: "In Review",  color: "#2563eb", bg: "rgba(37,99,235,0.08)" },
  }
  const c = config[status] ?? config.draft
  return <span className="inline-flex px-2 py-0.5 rounded-lg text-[11px] font-semibold" style={{ background: c.bg, color: c.color }}>{c.label}</span>
}

function VideoTypeBadge({ type }: { type: string }) {
  const config: Record<string, { label: string; color: string; bg: string }> = {
    uploaded: { label: "Uploaded", color: "#7c3aed", bg: "rgba(124,58,237,0.08)" },
    embedded: { label: "Embedded", color: "#0891b2", bg: "rgba(8,145,178,0.08)" },
  }
  const c = config[type] ?? config.embedded
  return <span className="inline-flex px-2 py-0.5 rounded-lg text-[11px] font-semibold" style={{ background: c.bg, color: c.color }}>{c.label}</span>
}

export default function AdminVideos() {
  const { categories } = useCategories()
  const [videos, setVideos] = useState<VideoArticle[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [category, setCategory] = useState("all")
  const [dateRange, setDateRange] = useState("all")
  const [page, setPage] = useState(1)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState("")

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const res = await getVideoArticles({
        page,
        limit: LIMIT,
        search: search || undefined,
        status: status === "all" ? undefined : status,
        category: category === "all" ? undefined : category,
        date_range: dateRange === "all" ? undefined : dateRange,
      })
      setVideos(res.data ?? [])
      setTotal(res.pagination?.total ?? 0)
    } catch {
      setError("Failed to load videos")
      setVideos([])
    } finally {
      setLoading(false)
    }
  }, [page, search, status, category, dateRange])

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load() }, 350)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => { load() }, [status, page, category, dateRange])

  const totalPages = Math.ceil(total / LIMIT)

  const handleSearchChange = (val: string) => {
    setSearch(val)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      setPage(1)
    }, 350)
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    setDeleteError("")
    try {
      await deleteVideoArticle(deleteId)
      setDeleteId(null)
      load()
    } catch (e: any) {
      setDeleteError(e?.message ?? "Delete failed.")
    } finally {
      setDeleting(false)
    }
  }

  const handleSort = async (videoId: string, currentOrder: number, direction: "up" | "down") => {
    const newOrder = direction === "up" ? currentOrder - 1 : currentOrder + 1
    if (newOrder < 0) return
    try {
      await updateVideoSortOrder(videoId, newOrder)
      load()
    } catch {
      // silently fail — sort is best-effort
    }
  }

  return (
    <div className="space-y-6" style={{ maxWidth: "1440px" }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Video size={22} style={{ color: "var(--accent)" }} />
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Videos</h1>
          </div>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>{total} total</p>
        </div>

        <Link
          href="/admin/videos/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-85"
          style={{ background: "var(--accent)", color: "#fff" }}
        >
          <Plus size={15} /> New Video
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl flex-1 min-w-[180px]"
          style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
        >
          <Search size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input
            value={search}
            onChange={e => handleSearchChange(e.target.value)}
            placeholder="Search videos\u2026"
            className="flex-1 text-sm outline-none bg-transparent"
            style={{ color: "var(--text-primary)" }}
          />
          {search && <button onClick={() => setSearch("")} style={{ color: "var(--text-muted)" }}><X size={13} /></button>}
        </div>

        <select
          value={status}
          onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="px-3 py-2.5 rounded-xl text-sm font-medium outline-none cursor-pointer"
          style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
        >
          {STATUSES.map(s => (
            <option key={s} value={s}>{s === "all" ? "All statuses" : s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>

        <select
          value={category}
          onChange={e => { setCategory(e.target.value); setPage(1) }}
          className="px-3 py-2.5 rounded-xl text-sm font-medium outline-none cursor-pointer"
          style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
        >
          <option value="all">All categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.slug}>{cat.name}</option>
          ))}
        </select>

        <select
          value={dateRange}
          onChange={e => { setDateRange(e.target.value); setPage(1) }}
          className="px-3 py-2.5 rounded-xl text-sm font-medium outline-none cursor-pointer"
          style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
        >
          <option value="all">All dates</option>
          <option value="today">Today</option>
          <option value="week">This week</option>
          <option value="month">This month</option>
        </select>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl text-sm"
          style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}>
          <AlertTriangle size={14} /> {error}
        </div>
      )}

      <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)", background: "var(--bg-surface)" }}>
        {loading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex gap-4 animate-pulse">
                <div className="skeleton flex-1 h-4 rounded" />
                <div className="skeleton w-20 h-4 rounded" />
                <div className="skeleton w-16 h-4 rounded" />
                <div className="skeleton w-16 h-4 rounded" />
              </div>
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🎬</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>No videos found.</p>
            <Link href="/admin/videos/new"
              className="inline-flex items-center gap-1.5 text-sm font-semibold mt-3 transition-opacity hover:opacity-75"
              style={{ color: "var(--accent)" }}>
              <Plus size={14} /> Add your first video
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
                  {["Video", "Status", "Type", "Category", "Views", "Likes", "Published", "Sort", ""].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {videos.map((v, i) => (
                  <tr key={v.id} className="transition-colors hover:bg-[var(--bg-subtle)]" style={{ borderBottom: i < videos.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-6 rounded flex-shrink-0 flex items-center justify-center" style={{ background: "var(--bg-muted)" }}>
                          <Play size={12} style={{ color: "var(--text-muted)" }} />
                        </div>
                        <div>
                          <p className="font-medium line-clamp-1" style={{ color: "var(--text-primary)" }}>{v.title}</p>
                          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>by {v.author_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={v.status} /></td>
                    <td className="px-4 py-3 whitespace-nowrap"><VideoTypeBadge type={v.video_type} /></td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}>{v.category_name}</td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}><span className="flex items-center gap-1"><Eye size={11} />{formatCount(v.view_count)}</span></td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}><span className="flex items-center gap-1"><Heart size={11} />{formatCount(v.like_count)}</span></td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}>
                      {v.published_at ? timeAgo(v.published_at) : "\u2014"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => handleSort(v.id, v.sort_order ?? 0, "up")}
                          disabled={i === 0}
                          className="p-1 rounded transition-colors hover:bg-[var(--bg-subtle)] disabled:opacity-30"
                          style={{ color: "var(--text-muted)" }}
                          title="Move up"
                        >
                          <ChevronUp size={13} />
                        </button>
                        <button
                          onClick={() => handleSort(v.id, v.sort_order ?? 0, "down")}
                          disabled={i === videos.length - 1}
                          className="p-1 rounded transition-colors hover:bg-[var(--bg-subtle)] disabled:opacity-30"
                          style={{ color: "var(--text-muted)" }}
                          title="Move down"
                        >
                          <ChevronDown size={13} />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link href={`/admin/videos/${v.id}`}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors hover:bg-[var(--accent-light)]"
                          style={{ color: "var(--accent)" }}
                          title="Edit video"
                        >
                          <Edit2 size={12} /> Edit
                        </Link>
                        <Link href={`/video/${v.slug}`} target="_blank"
                          className="p-1.5 rounded-lg transition-colors hover:bg-[var(--bg-subtle)]"
                          style={{ color: "var(--text-muted)" }}
                          title="View video"
                        >
                          <ExternalLink size={14} />
                        </Link>
                        <button
                          onClick={() => { setDeleteId(v.id); setDeleteError("") }}
                          className="p-1.5 rounded-lg transition-colors hover:bg-[rgba(185,28,28,0.08)]"
                          style={{ color: "var(--breaking)" }}
                          title="Delete video"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 transition-opacity hover:opacity-70"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>Previous</button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 transition-opacity hover:opacity-70"
              style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>Next</button>
          </div>
        </div>
      )}

      {deleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={() => !deleting && setDeleteId(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 shadow-2xl"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
            onClick={e => e.stopPropagation()}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
              style={{ background: "rgba(185,28,28,0.08)" }}
            >
              <Trash2 size={18} style={{ color: "var(--breaking)" }} />
            </div>
            <h3 className="font-bold text-base mb-1" style={{ color: "var(--text-primary)" }}>
              Delete this video?
            </h3>
            <p className="text-sm mb-5 leading-relaxed" style={{ color: "var(--text-muted)" }}>
              This is permanent and cannot be undone. All views, likes, and
              comments on this video will also be removed.
            </p>
            {deleteError && (
              <p className="text-xs mb-3" style={{ color: "var(--breaking)" }}>{deleteError}</p>
            )}
            <div className="flex gap-3">
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 transition-opacity hover:opacity-80"
                style={{ background: "var(--breaking)", color: "#fff" }}
              >
                {deleting ? "Deleting\u2026" : "Yes, delete"}
              </button>
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
