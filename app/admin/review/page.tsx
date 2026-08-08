"use client"

import { useState, useEffect } from "react"
import {
  CheckCircle, XCircle, RotateCcw, Eye, Clock,
  AlertTriangle, FileText, ChevronDown, ChevronUp,
  User, Tag, BookOpen, Play,
} from "lucide-react"
import { getReviewQueue, reviewAction } from "@/lib/api/articles"
import { getVideoReviewQueue, videoReviewAction } from "@/lib/api/videos"
import { cloudinaryCropUrl, timeAgo } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import { getVideoThumbnail, formatDuration } from "@/lib/videoUtils"
import ArticleCoverImage from "@/components/ui/ArticleCoverImage"
import type { ApiResponse, ReviewArticle } from "@/lib/types"

type ActionState = "idle" | "loading" | "done" | "error"
type ReviewActionResponse = ApiResponse<{ id: string; slug: string; title: string; status: string }>



function ArticleReviewCard({ article, onAction, }: {
  article: ReviewArticle
  onAction: (id: string, action: "approve" | "request_changes" | "reject") => Promise<ReviewActionResponse>
}) {
  const [expanded, setExpanded] = useState(false)
  const [actionState, setActionState] = useState<ActionState>("idle")
  const [actionError, setActionError] = useState("")
  const [activeAction, setActiveAction] = useState<string | null>(null)

  const handle = async (action: "approve" | "request_changes" | "reject") => {
    if (actionState === "loading") return
    setActionState("loading"); setActiveAction(action); setActionError("")
    try {
      const response = await onAction(article.id, action)
      if (!response.success) throw new Error(response.message || "Action failed.")
      setActionState("done")
    } catch (e: any) {
      setActionError(e?.message ?? "Action failed.")
      setActionState("error"); setActiveAction(null)
    }
  }

  if (actionState === "done") return null

  return (
    <div className="rounded-2xl overflow-hidden transition-shadow hover:shadow-md" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-2">
              {article.is_breaking && <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md" style={{ background: "var(--breaking)", color: "#fff" }}>Breaking</span>}
              {article.is_featured && <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>Featured</span>}
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md" style={{ background: article.category_color ? `${article.category_color}18` : "var(--bg-subtle)", color: article.category_color ?? "var(--text-muted)" }}>{article.category_name}</span>
            </div>
            <h2 className="text-base font-bold leading-snug mb-1" style={{ color: "var(--text-primary)" }}>{article.title}</h2>
            {article.subtitle && <p className="text-sm mb-2" style={{ color: "var(--text-secondary)" }}>{article.subtitle}</p>}
            <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: "var(--text-muted)" }}>
              <span className="flex items-center gap-1"><User size={11} /> {article.author_name}</span>
              <span className="flex items-center gap-1"><Clock size={11} /> Submitted {timeAgo(article.created_at)}</span>
              <span className="flex items-center gap-1"><BookOpen size={11} /> {article.reading_time} min read</span>
              {article.tags?.length > 0 && <span className="flex items-center gap-1"><Tag size={11} />{article.tags.map(t => t.name).join(", ")}</span>}
            </div>
          </div>
          {article.cover_image && (
            <ArticleCoverImage
              src={article.cover_image}
              alt=""
              crop={article.cover_crop ?? null}
              cloudW={160}
              cloudH={90}
              className="flex-shrink-0 rounded-xl"
              style={{ width: "80px" }}
              noHover
            />
          )}
        </div>
        {article.excerpt && <p className="text-sm mt-3 leading-relaxed line-clamp-2" style={{ color: "var(--text-secondary)" }}>{article.excerpt}</p>}
        {actionState === "error" && (
          <div className="flex items-center gap-2 mt-3 p-2.5 rounded-xl text-xs" style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}>
            <AlertTriangle size={12} /> {actionError}
          </div>
        )}
      </div>

      {expanded && (
        <div className="px-5 pb-4 pt-2 text-sm leading-relaxed max-h-[480px] overflow-y-auto"
          style={{ borderTop: "1px solid var(--border)", color: "var(--text-secondary)" }}
          dangerouslySetInnerHTML={{ __html: article.body }} />
      )}

      <div className="flex flex-wrap items-center gap-2 px-5 py-3" style={{ borderTop: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
        <button onClick={() => setExpanded(e => !e)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors hover:bg-[var(--bg-surface)]"
          style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
          <Eye size={12} />{expanded ? "Hide preview" : "Preview article"}{expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </button>
        <div className="flex-1" />
        <button onClick={() => handle("request_changes")} disabled={actionState === "loading"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-50 transition-opacity hover:opacity-80"
          style={{ background: "rgba(217,119,6,0.10)", color: "#d97706", border: "1px solid rgba(217,119,6,0.25)" }}>
          <RotateCcw size={12} />{actionState === "loading" && activeAction === "request_changes" ? "Sending\u2026" : "Request changes"}
        </button>
        <button onClick={() => handle("reject")} disabled={actionState === "loading"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-50 transition-opacity hover:opacity-80"
          style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}>
          <XCircle size={12} />{actionState === "loading" && activeAction === "reject" ? "Rejecting\u2026" : "Reject"}
        </button>
        <button onClick={() => handle("approve")} disabled={actionState === "loading"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-50 transition-opacity hover:opacity-80"
          style={{ background: "rgba(22,163,74,0.10)", color: "#16a34a", border: "1px solid rgba(22,163,74,0.25)" }}>
          <CheckCircle size={12} />{actionState === "loading" && activeAction === "approve" ? "Approving\u2026" : "Approve & publish"}
        </button>
      </div>
    </div>
  )
}

function VideoReviewCard({ video, onAction, }: {
  video: ReviewArticle
  onAction: (id: string, action: "approve" | "request_changes" | "reject") => Promise<ReviewActionResponse>
}) {
  const [expanded, setExpanded] = useState(false)
  const [actionState, setActionState] = useState<ActionState>("idle")
  const [actionError, setActionError] = useState("")
  const [activeAction, setActiveAction] = useState<string | null>(null)

  const handle = async (action: "approve" | "request_changes" | "reject") => {
    if (actionState === "loading") return
    setActionState("loading"); setActiveAction(action); setActionError("")
    try {
      const response = await onAction(video.id, action)
      if (!response.success) throw new Error(response.message || "Action failed.")
      setActionState("done")
    } catch (e: any) {
      setActionError(e?.message ?? "Action failed.")
      setActionState("error"); setActiveAction(null)
    }
  }

  if (actionState === "done") return null

  return (
    <div className="rounded-2xl overflow-hidden transition-shadow hover:shadow-md" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-2">
              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>Video</span>
              {video.is_featured && <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>Featured</span>}
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md" style={{ background: video.category_color ? `${video.category_color}18` : "var(--bg-subtle)", color: video.category_color ?? "var(--text-muted)" }}>{video.category_name}</span>
            </div>
            <h2 className="text-base font-bold leading-snug mb-1" style={{ color: "var(--text-primary)" }}>{video.title}</h2>
            {video.subtitle && <p className="text-sm mb-2" style={{ color: "var(--text-secondary)" }}>{video.subtitle}</p>}
            <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: "var(--text-muted)" }}>
              <span className="flex items-center gap-1"><User size={11} /> {video.author_name}</span>
              <span className="flex items-center gap-1"><Clock size={11} /> Submitted {timeAgo(video.created_at)}</span>
            </div>
          </div>
          {video.cover_image && (
            <div className="relative flex-shrink-0 rounded-xl overflow-hidden" style={{ width: "120px", aspectRatio: "16/9", background: "var(--bg-muted)" }}>
              <img src={video.cover_image} alt={video.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Play size={16} fill="currentColor" style={{ color: "#fff" }} />
              </div>
            </div>
          )}
        </div>
        {video.excerpt && <p className="text-sm mt-3 leading-relaxed line-clamp-2" style={{ color: "var(--text-secondary)" }}>{video.excerpt}</p>}
        {actionState === "error" && (
          <div className="flex items-center gap-2 mt-3 p-2.5 rounded-xl text-xs" style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}>
            <AlertTriangle size={12} /> {actionError}
          </div>
        )}
      </div>

      {expanded && (
        <div className="px-5 pb-4 pt-2 text-sm leading-relaxed max-h-[480px] overflow-y-auto"
          style={{ borderTop: "1px solid var(--border)", color: "var(--text-secondary)" }}>
          {video.body && <div dangerouslySetInnerHTML={{ __html: video.body }} />}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 px-5 py-3" style={{ borderTop: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
        <button onClick={() => setExpanded(e => !e)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors hover:bg-[var(--bg-surface)]"
          style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
          <Eye size={12} />{expanded ? "Hide preview" : "Preview video"}{expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </button>
        <div className="flex-1" />
        <button onClick={() => handle("request_changes")} disabled={actionState === "loading"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-50 transition-opacity hover:opacity-80"
          style={{ background: "rgba(217,119,6,0.10)", color: "#d97706", border: "1px solid rgba(217,119,6,0.25)" }}>
          <RotateCcw size={12} />{actionState === "loading" && activeAction === "request_changes" ? "Sending\u2026" : "Request changes"}
        </button>
        <button onClick={() => handle("reject")} disabled={actionState === "loading"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-50 transition-opacity hover:opacity-80"
          style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}>
          <XCircle size={12} />{actionState === "loading" && activeAction === "reject" ? "Rejecting\u2026" : "Reject"}
        </button>
        <button onClick={() => handle("approve")} disabled={actionState === "loading"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-50 transition-opacity hover:opacity-80"
          style={{ background: "rgba(22,163,74,0.10)", color: "#16a34a", border: "1px solid rgba(22,163,74,0.25)" }}>
          <CheckCircle size={12} />{actionState === "loading" && activeAction === "approve" ? "Approving\u2026" : "Approve & publish"}
        </button>
      </div>
    </div>
  )
}

export default function ReviewQueue() {
  const [articles, setArticles] = useState<ReviewArticle[]>([])
  const [videos, setVideos] = useState<ReviewArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const fetchQueue = async () => {
    setLoading(true); setError("")
    try {
      const [articlesRes, videosRes] = await Promise.all([
        getReviewQueue().catch(() => ({ success: false, data: [] as ReviewArticle[] })),
        getVideoReviewQueue().catch(() => ({ success: false, data: [] as ReviewArticle[] })),
      ])
      setArticles(articlesRes.data ?? [])
      setVideos(videosRes.data ?? [])
    } catch (e: any) {
      setError(e?.message ?? "Failed to load review queue.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchQueue() }, [])

  const handleArticleAction = async (id: string, action: "approve" | "request_changes" | "reject") => {
    const response = await reviewAction(id, action)
    if (!response.success) throw new Error(response.message || "Unable to complete review action.")
    setArticles(prev => prev.filter(a => a.id !== id))
    setSuccess(response.message ?? "Article approved successfully.")
    window.setTimeout(() => setSuccess(""), 3000)
    return response
  }

  const handleVideoAction = async (id: string, action: "approve" | "request_changes" | "reject") => {
    const response = await videoReviewAction(id, action)
    if (!response.success) throw new Error(response.message || "Unable to complete review action.")
    setVideos(prev => prev.filter(v => v.id !== id))
    setSuccess(response.message ?? "Video approved successfully.")
    window.setTimeout(() => setSuccess(""), 3000)
    return response
  }

  const totalCount = articles.length + videos.length

  return (
    <div style={{ color: "var(--text-primary)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Review Queue</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            {loading ? "Loading\u2026" : `${totalCount} item${totalCount !== 1 ? "s" : ""} awaiting review`}
          </p>
        </div>
      </div>

      {success && <div className="flex items-center gap-2 p-3 rounded-xl mb-5 text-sm" style={{ background: "rgba(22,163,74,0.08)", color: "#166534", border: "1px solid rgba(22,163,74,0.18)" }}><CheckCircle size={14} /> {success}</div>}
      {error && <div className="flex items-center gap-2 p-3 rounded-xl mb-5 text-sm" style={{ background: "rgba(185,28,28,0.07)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.12)" }}><AlertTriangle size={14} /> {error}</div>}

      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="w-6 h-6 rounded-full animate-spin" style={{ border: "2px solid var(--border)", borderTop: "2px solid var(--accent)" }} />
        </div>
      )}

      {!loading && totalCount === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <FileText size={40} style={{ color: "var(--text-muted)", opacity: 0.25 }} />
          <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>No items pending review</p>
          <p className="text-xs" style={{ color: "var(--text-muted)", opacity: 0.7 }}>When authors submit articles or videos they&apos;ll appear here</p>
        </div>
      )}

      {!loading && totalCount > 0 && (
        <div className="flex flex-col gap-4">
          {articles.length > 0 && (
            <>
              {articles.map(article => <ArticleReviewCard key={article.id} article={article} onAction={handleArticleAction} />)}
            </>
          )}
          {videos.length > 0 && (
            <>
              {videos.map(video => <VideoReviewCard key={video.id} video={video} onAction={handleVideoAction} />)}
            </>
          )}
        </div>
      )}
    </div>
  )
}
