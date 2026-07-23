"use client"

import { useState, useEffect, useCallback } from "react"
import {
  ChevronLeft, ChevronRight, Inbox, CheckCircle2,
  Clock, AlertTriangle,
} from "lucide-react"
import ShortStoryCard from "./ShortStoryCard"
import EditImageModal from "./EditImageModal"
import EditTextModal from "./EditTextModal"
import {
  listShortStories, reviewShortStory, retryShortStory,
  deleteShortStory, updateShortStory,
} from "@/lib/api/shortStories"
import type { ShortStory, ShortStoryAdminStatus } from "@/types/shortStory"

interface ShortStoryListProps {
  refreshTrigger: number
}

type Tab = "pending_review" | "approved"

const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: "pending_review", label: "Pending", icon: Clock },
  { key: "approved", label: "Published", icon: CheckCircle2 },
]

export default function ShortStoryList({ refreshTrigger }: ShortStoryListProps) {
  const [activeTab, setActiveTab] = useState<Tab>("pending_review")
  const [stories, setStories] = useState<ShortStory[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [hasNext, setHasNext] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const [editImageStory, setEditImageStory] = useState<ShortStory | null>(null)
  const [editTextStory, setEditTextStory] = useState<ShortStory | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<ShortStory | null>(null)

  const LIMIT = 10

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message })
    setTimeout(() => setNotice(null), 4000)
  }

  const fetchStories = useCallback(async (tab: Tab, p: number) => {
    setLoading(true)
    try {
      const res = await listShortStories({ status: tab, page: p, limit: LIMIT })
      if (res.success) {
        setStories(res.data)
        setTotal(res.total)
        setHasNext(res.pagination.hasNextPage)
      }
    } catch {
      showNotice("error", "Failed to load stories")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStories(activeTab, page)
  }, [activeTab, page, refreshTrigger, fetchStories])

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab)
    setPage(1)
  }

  const handleApprove = async (story: ShortStory) => {
    try {
      const res = await reviewShortStory(story.id, "approved")
      if (res.success) {
        showNotice("success", "Story approved")
        fetchStories(activeTab, page)
      }
    } catch {
      showNotice("error", "Failed to approve story")
    }
  }

  const handleReject = async (story: ShortStory) => {
    try {
      const res = await reviewShortStory(story.id, "rejected")
      if (res.success) {
        showNotice("success", "Story rejected")
        fetchStories(activeTab, page)
      }
    } catch {
      showNotice("error", "Failed to reject story")
    }
  }

  const handleRetry = async (story: ShortStory) => {
    try {
      const res = await retryShortStory(story.id)
      if (res.success) {
        if (res.data.failure_reason === "target_rate_limited") {
          showNotice("error", "This website is still rate-limiting. Please wait a few minutes before trying again.")
        } else if (res.data.extraction_status === "pending") {
          showNotice("success", "Retrying extraction...")
        } else {
          showNotice("success", "Retrying extraction...")
        }
        fetchStories(activeTab, page)
      } else {
        showNotice("error", res.message ?? "Failed to retry extraction")
      }
    } catch {
      showNotice("error", "Failed to retry extraction")
    }
  }

  const handleDelete = async (story: ShortStory) => {
    try {
      const res = await deleteShortStory(story.id)
      if (res.success) {
        showNotice("success", "Story deleted")
        setConfirmDelete(null)
        fetchStories(activeTab, page)
      }
    } catch {
      showNotice("error", "Failed to delete story")
    }
  }

  const handleImageSave = async (storyId: string, heroImageUrl: string) => {
    try {
      const res = await updateShortStory(storyId, { hero_image_url: heroImageUrl })
      if (res.success) {
        showNotice("success", "Image updated")
        setEditImageStory(null)
        fetchStories(activeTab, page)
      }
    } catch {
      showNotice("error", "Failed to update image")
    }
  }

  const handleTextSave = async (storyId: string, patch: { title: string; short_story_content: string }) => {
    try {
      const res = await updateShortStory(storyId, patch)
      if (res.success) {
        showNotice("success", "Text updated")
        setEditTextStory(null)
        fetchStories(activeTab, page)
      }
    } catch {
      showNotice("error", "Failed to update text")
    }
  }

  return (
    <div>
      {/* Notice banner */}
      {notice && (
        <div
          className="mb-4 px-4 py-3 rounded-xl text-sm font-medium"
          style={{
            background: notice.type === "success" ? "rgba(21,128,61,0.07)" : "rgba(185,28,28,0.07)",
            color: notice.type === "success" ? "var(--positive)" : "var(--breaking)",
            border: `1px solid ${notice.type === "success" ? "rgba(21,128,61,0.15)" : "rgba(185,28,28,0.15)"}`,
          }}
        >
          {notice.message}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-4">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => handleTabChange(key)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              background: activeTab === key ? "var(--accent)" : "var(--bg-subtle)",
              color: activeTab === key ? "#fff" : "var(--text-secondary)",
            }}
          >
            <Icon size={14} />
            {label}
            {key === "pending_review" && total > 0 && activeTab === key && (
              <span className="ml-1 text-[11px] opacity-80">({total})</span>
            )}
          </button>
        ))}
      </div>

      {/* Story list */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="w-full max-w-[360px] rounded-2xl overflow-hidden"
              style={{ border: "1px solid var(--border)" }}
            >
              <div className="w-full skeleton" style={{ aspectRatio: "16/9" }} />
              <div className="p-4 space-y-2">
                <div className="h-5 w-3/4 rounded skeleton" />
                <div className="h-3 w-full rounded skeleton" />
                <div className="h-3 w-5/6 rounded skeleton" />
                <div className="h-3 w-4/6 rounded skeleton" />
              </div>
            </div>
          ))}
        </div>
      ) : stories.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 rounded-2xl"
          style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)" }}
        >
          <Inbox size={40} style={{ color: "var(--text-faint)" }} />
          <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>
            {activeTab === "pending_review"
              ? "No pending stories"
              : "No published stories"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stories.map((story) => (
            <ShortStoryCard
              key={story.id}
              story={story}
              mode={activeTab === "pending_review" ? "pending" : "published"}
              onEditImage={setEditImageStory}
              onEditStory={setEditTextStory}
              onApprove={activeTab === "pending_review" ? handleApprove : undefined}
              onReject={activeTab === "pending_review" ? handleReject : undefined}
              onRetry={activeTab === "pending_review" ? handleRetry : undefined}
              onDelete={setConfirmDelete}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {(page > 1 || hasNext) && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="p-2 rounded-lg disabled:opacity-30 hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <ChevronLeft size={18} style={{ color: "var(--text-secondary)" }} />
          </button>
          <span className="text-sm" style={{ color: "var(--text-muted)" }}>
            Page {page}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={!hasNext}
            className="p-2 rounded-lg disabled:opacity-30 hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <ChevronRight size={18} style={{ color: "var(--text-secondary)" }} />
          </button>
        </div>
      )}

      {/* Edit Image Modal */}
      {editImageStory && (
        <EditImageModal
          story={editImageStory}
          onClose={() => setEditImageStory(null)}
          onSave={handleImageSave}
        />
      )}

      {/* Edit Text Modal */}
      {editTextStory && (
        <EditTextModal
          story={editTextStory}
          onClose={() => setEditTextStory(null)}
          onSave={handleTextSave}
        />
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle size={20} style={{ color: "var(--breaking)" }} />
              <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
                Delete Story
              </h3>
            </div>
            <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
              Are you sure you want to delete this story? This action cannot be undone.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white transition-colors"
                style={{ background: "var(--breaking)" }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
