"use client"

import { useState, useEffect, useRef, useCallback, Suspense } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import {
  Heart, Bookmark, Link2, CornerDownRight, Trash2, X
} from "lucide-react"
import { useAuth } from "@/lib/auth/AuthContext"
import type { Article } from "@/lib/types"
import { formatCount, timeAgo } from "@/lib/utils"
import {
  toggleLike, getLikeStatus, trackView, getComments, postComment, deleteComment
} from "@/lib/api/articles"
import type { Comment } from "@/lib/api/articles"
import { toggleSaveArticle, getInitialSaveStatus } from "@/lib/api/saved"
import { useReadingTracker } from "@/hooks/useReadingTracker"
import { useUserTracker } from "@/hooks/useUserTracker"
import CommentNudge from "./CommentNudge"
import PostReadingOverlay from "./PostReadingOverlay"
import FeedbackOverlay from "./FeedbackOverlay"

function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const el = document.documentElement
      const top = el.scrollTop || document.body.scrollTop
      const h = el.scrollHeight - el.clientHeight
      setProgress(h > 0 ? (top / h) * 100 : 0)
    }
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  return (
    <div className="fixed top-0 left-0 z-60 h-0.75 transition-all duration-100"
      style={{ width: `${progress}%`, background: "var(--accent)" }} />
  )
}

function SaveGateModal({ onClose }: { onClose: () => void }) {
  const handleBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-6"
      style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
      onClick={handleBackdrop}>
      <div className="w-full rounded-2xl p-6 relative"
        style={{ maxWidth: "400px", background: "var(--bg-surface)", border: "1px solid var(--border)", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
        <button onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg transition-colors hover:bg-(--bg-subtle)"
          style={{ color: "var(--text-muted)" }} aria-label="Close">
          <X size={16} />
        </button>
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
          <Bookmark size={22} />
        </div>
        <h2 className="text-lg font-bold mb-1.5 tracking-tight" style={{ color: "var(--text-primary)" }}>
          Save this article
        </h2>
        <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--text-muted)" }}>
          Sign in to save articles and access them from any device — completely free.
        </p>
        <div className="flex flex-col gap-2.5">
          <Link href="/login"
            className="flex items-center justify-center w-full rounded-xl text-sm font-bold transition-opacity hover:opacity-90"
            style={{ height: "46px", background: "var(--accent)", color: "#fff" }}>
            Sign in
          </Link>
          <Link href="/register"
            className="flex items-center justify-center w-full rounded-xl text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ height: "46px", background: "var(--bg-subtle)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
            Create free account
          </Link>
        </div>
      </div>
    </div>
  )
}

function ActionBar({
  article, liked, likeCount, saved, savePending, onLike, onSave,
}: {
  article: Article
  liked: boolean
  likeCount: number
  saved: boolean
  savePending: boolean
  onLike: () => void
  onSave: () => void
}) {
  const [copied, setCopied] = useState(false)

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareTwitter = () => {
    const text = encodeURIComponent(article.title)
    const url = encodeURIComponent(window.location.href)
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank")
  }

  const shareWhatsApp = () => {
    const text = encodeURIComponent(`${article.title} ${window.location.href}`)
    window.open(`https://wa.me/?text=${text}`, "_blank")
  }

  const base: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px",
    height: "36px",
    padding: "0 11px",
    borderRadius: "8px",
    fontWeight: 500,
    whiteSpace: "nowrap",
    flexShrink: 0,
    cursor: "pointer",
    border: "1px solid var(--border)",
    background: "var(--bg-subtle)",
    color: "var(--text-secondary)",
    transition: "opacity 150ms",
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <button onClick={onLike}
        style={{ ...base, ...(liked ? { background: "var(--breaking-bg, #fef2f2)", border: "1px solid var(--breaking)", color: "var(--breaking)" } : {}) }}
        aria-label="Like article">
        <Heart size={15} fill={liked ? "currentColor" : "none"} style={{ flexShrink: 0 }} />
        <span>{formatCount(likeCount)}</span>
      </button>

      <button onClick={shareTwitter} style={base} title="Share on X" aria-label="Share on X">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
        <span className="hidden sm:inline">Share</span>
      </button>

      <button onClick={shareWhatsApp} style={base} title="Share on WhatsApp" aria-label="Share on WhatsApp">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
        <span className="hidden sm:inline">WhatsApp</span>
      </button>

      <button onClick={copyLink}
        style={{ ...base, ...(copied ? { background: "var(--positive-bg, #f0fdf4)", border: "1px solid var(--positive, #16a34a)", color: "var(--positive, #16a34a)" } : {}) }}
        aria-label="Copy link">
        <Link2 size={14} style={{ flexShrink: 0 }} />
        <span className="hidden sm:inline">{copied ? "Copied!" : "Copy"}</span>
      </button>

      <button onClick={onSave} disabled={savePending}
        style={{ ...base, marginLeft: "auto", opacity: savePending ? 0.6 : 1, cursor: savePending ? "not-allowed" : "pointer", ...(saved ? { background: "var(--accent-light)", border: "1px solid var(--accent)", color: "var(--accent)" } : {}) }}
        aria-label={saved ? "Unsave article" : "Save article"}>
        <Bookmark size={14} fill={saved ? "currentColor" : "none"} style={{ flexShrink: 0 }} />
        <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
      </button>
    </div>
  )
}

function CommentsSection({
  articleId,
}: {
  articleId: string
}) {
  const { user, isLoggedIn, emailVerified } = useAuth()

  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)

  const [body, setBody] = useState<string>("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [successMsg, setSuccessMsg] = useState("")
  const [showAuthNudge, setShowAuthNudge] = useState(false)

  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyBody, setReplyBody] = useState("")
  const [replySubmitting, setReplySubmitting] = useState(false)
  const [replyError, setReplyError] = useState("")
  const [replyAuthNudge, setReplyAuthNudge] = useState(false)

  const replyRef = useRef<HTMLTextAreaElement>(null)

  const load = useCallback(async () => {
    try {
      const res = await getComments(articleId)
      setComments(res.data ?? [])
    } catch {
      setComments([])
    } finally {
      setLoading(false)
    }
  }, [articleId])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (replyingTo) setTimeout(() => replyRef.current?.focus(), 50)
  }, [replyingTo])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isLoggedIn) { setShowAuthNudge(true); return }
    if (!emailVerified) { setError("Please verify your email before posting."); return }
    if (!body.trim()) return

    setSubmitting(true)
    setError("")
    setSuccessMsg("")
    setShowAuthNudge(false)

    try {
      const result = await postComment(articleId, body.trim())
      setBody("")
      setSuccessMsg(result.message ?? "Comment posted")
      setTimeout(() => setSuccessMsg(""), 6000)
      await load()
    } catch {
      setError("Could not post comment. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const submitReply = async (parentId: string) => {
    if (!isLoggedIn) { setReplyAuthNudge(true); return }
    if (!emailVerified) { setReplyError("Please verify your email before replying."); return }
    if (!replyBody.trim()) return

    setReplySubmitting(true)
    setReplyError("")
    setReplyAuthNudge(false)

    try {
      await postComment(articleId, replyBody.trim(), parentId)
      setReplyBody("")
      setReplyingTo(null)
      await load()
    } catch {
      setReplyError("Could not post reply. Please try again.")
    } finally {
      setReplySubmitting(false)
    }
  }

  const remove = async (commentId: string) => {
    try {
      await deleteComment(commentId)
      setComments(prev => prev.filter(c => c.id !== commentId))
    } catch {}
  }

  const closeReply = () => {
    setReplyingTo(null)
    setReplyBody("")
    setReplyError("")
    setReplyAuthNudge(false)
  }

  const SignInPrompt = () => (
    <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
      <Link href="/login" className="font-semibold hover:underline"
        style={{ color: "var(--text-secondary)" }}>Sign in</Link>
      {" "}or{" "}
      <Link href="/register" className="font-semibold hover:underline"
        style={{ color: "var(--text-secondary)" }}>create an account</Link>
      {" "}to post comments.
    </p>
  )

  return (
    <section className="mt-12">
      <div className="flex items-center gap-3 pb-4 mb-8"
        style={{ borderBottom: "1px solid var(--border)" }}>
        <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Discussion
        </h3>
        {comments.length > 0 && (
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {comments.length} {comments.length === 1 ? "comment" : "comments"}
          </span>
        )}
      </div>

      <form onSubmit={submit} className="mb-10">
        <label htmlFor="comment-input" className="sr-only">Post a comment</label>
        <textarea id="comment-input" value={body} onChange={e => { setBody(e.target.value); if (showAuthNudge) setShowAuthNudge(false) }}
          placeholder="Share your thoughts…" rows={3}
          className="w-full px-0 py-3 text-sm resize-none outline-none"
          style={{ background: "transparent", color: "var(--text-primary)", borderBottom: "1px solid var(--border)", borderTop: "none", borderLeft: "none", borderRight: "none", borderRadius: 0, lineHeight: "1.6" }} />
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {isLoggedIn ? user?.full_name : "Not signed in"}
          </span>
          <button type="submit" disabled={submitting || (isLoggedIn && !body.trim())}
            className="text-xs font-semibold px-4 py-2 rounded disabled:opacity-40 transition-opacity hover:opacity-80"
            style={{ background: "var(--text-primary)", color: "var(--bg)" }}>
            {submitting ? "Posting…" : "Post comment"}
          </button>
        </div>
        {showAuthNudge && <SignInPrompt />}
        {isLoggedIn && !emailVerified && (
          <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
            Please verify your email to post comments.
          </p>
        )}
        {error && <p role="alert" className="text-xs mt-2" style={{ color: "var(--breaking)" }}>{error}</p>}
        {successMsg && <p role="status" className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>{successMsg}</p>}
      </form>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map(n => (
            <div key={n} className="flex gap-3">
              <div className="skeleton w-7 h-7 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="skeleton h-3 w-28 rounded" />
                <div className="skeleton h-3 w-full rounded" />
                <div className="skeleton h-3 w-3/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm py-6" style={{ color: "var(--text-muted)" }}>No comments yet.</p>
      ) : (
        <div className="space-y-8">
          {comments.map(comment => (
            <div key={comment.id}>
              <div className="flex gap-3 group">
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-semibold overflow-hidden mt-0.5"
                  style={{ background: "var(--bg-subtle)", color: "var(--text-muted)" }}>
                  {comment.author_avatar
                    ? <Image src={comment.author_avatar} alt="" className="w-full h-full object-cover" width={28} height={28} unoptimized sizes="28px" />
                    : (comment.author_name?.charAt(0) ?? "?").toUpperCase()
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                      {comment.author_name ?? "Anonymous"}
                    </span>
                    {comment.is_pinned && (
                      <span className="text-[10px] uppercase tracking-wide" style={{ color: "var(--accent)" }}>Pinned</span>
                    )}
                    <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{timeAgo(comment.created_at)}</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{comment.body}</p>
                  <button onClick={() => replyingTo === comment.id ? closeReply() : (setReplyingTo(comment.id), setReplyBody(""), setReplyError(""), setReplyAuthNudge(false))}
                    className="mt-2 text-[11px] flex items-center gap-1 transition-opacity hover:opacity-60 p-1 -m-1 rounded"
                    style={{ color: "var(--text-muted)" }}>
                    <CornerDownRight size={11} />
                    {replyingTo === comment.id ? "Cancel" : "Reply"}
                  </button>

                  {replyingTo === comment.id && (
                    <div className="mt-3 pl-4" style={{ borderLeft: "2px solid var(--border)" }}>
                      <label htmlFor={`reply-${comment.id}`} className="sr-only">Reply to {comment.author_name ?? "this comment"}</label>
                      <textarea id={`reply-${comment.id}`} ref={replyRef} value={replyBody}
                        onChange={e => { setReplyBody(e.target.value); if (replyAuthNudge) setReplyAuthNudge(false) }}
                        placeholder={`Reply to ${comment.author_name ?? "this comment"}…`} rows={2}
                        className="w-full px-0 py-2 text-sm resize-none outline-none"
                        style={{ background: "transparent", color: "var(--text-primary)", borderBottom: "1px solid var(--border)", borderTop: "none", borderLeft: "none", borderRight: "none", borderRadius: 0, lineHeight: "1.6" }} />
                      <div className="flex items-center justify-between mt-2">
                        <button type="button" onClick={closeReply}
                          className="text-[11px] transition-opacity hover:opacity-60" style={{ color: "var(--text-muted)" }}>Cancel</button>
                        <button type="button" onClick={() => submitReply(comment.id)}
                          disabled={replySubmitting || (isLoggedIn && !replyBody.trim())}
                          className="text-[11px] font-semibold px-3 py-1.5 rounded disabled:opacity-40 transition-opacity hover:opacity-80"
                          style={{ background: "var(--text-primary)", color: "var(--bg)" }}>
                          {replySubmitting ? "Posting…" : "Reply"}
                        </button>
                      </div>
                      {replyAuthNudge && <SignInPrompt />}
                      {replyError && <p role="alert" className="text-xs mt-1" style={{ color: "var(--breaking)" }}>{replyError}</p>}
                    </div>
                  )}

                  {comment.replies && comment.replies.length > 0 && (
                    <div className="mt-5 space-y-5 pl-4" style={{ borderLeft: "2px solid var(--border)" }}>
                      {comment.replies.map(reply => (
                        <div key={reply.id} className="flex gap-3 group/reply">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-semibold overflow-hidden mt-0.5"
                            style={{ background: "var(--bg-subtle)", color: "var(--text-muted)" }}>
                            {reply.author_avatar
                              ? <Image src={reply.author_avatar} alt="" className="w-full h-full object-cover" width={24} height={24} unoptimized sizes="24px" />
                              : (reply.author_name?.charAt(0) ?? "?").toUpperCase()
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2 mb-1">
                              <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                                {reply.author_name ?? "Anonymous"}
                              </span>
                              <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{timeAgo(reply.created_at)}</span>
                            </div>
                            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{reply.body}</p>
                          </div>
                          {user?.id && (
                            <button onClick={() => remove(reply.id)}
                              className="opacity-0 group-hover/reply:opacity-100 transition-opacity p-1.5 self-start mt-0.5 rounded"
                              style={{ color: "var(--text-muted)" }} aria-label="Delete reply">
                              <Trash2 size={11} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {user?.id && (
                  <button onClick={() => remove(comment.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 self-start mt-0.5 rounded"
                    style={{ color: "var(--text-muted)" }} aria-label="Delete comment">
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

interface ArticleClientProps {
  article: Article
}

function ArticleClientInner({ article }: ArticleClientProps) {
  const { isLoggedIn } = useAuth()
  const searchParams = useSearchParams()
  const debug = searchParams.get("debug") === "engagement"

  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(article.like_count)
  const [saved, setSaved] = useState(false)
  const [savePending, setSavePending] = useState(false)
  const [showSaveGate, setShowSaveGate] = useState(false)

  // Engagement overlay states
  const [showCommentNudge, setShowCommentNudge] = useState(false)
  const [showPostReading, setShowPostReading] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)

  // User tracker for feedback frequency control
  const userTracker = useUserTracker(article.id ?? "")

  // Reading tracker with engagement triggers
  const readingTracker = useReadingTracker({
    articleId: article.id ?? "",
    on50Percent: () => {
      if (debug) { setShowCommentNudge(true); return }
      if (!userTracker.commentNudgeShownThisSession) {
        setShowCommentNudge(true)
        userTracker.markCommentNudgeShown?.()
      }
    },
    on90Percent: () => {
      if (debug) { setShowPostReading(true); return }
      setShowPostReading(true)
    },
    onComplete: () => {
      if (debug) { setShowPostReading(true); setShowFeedback(true); return }
      if (!userTracker.hasSubmittedFeedback) {
        const lastShown = userTracker.lastFeedbackShown
        const inCooldown = lastShown && (Date.now() - lastShown) < 48 * 60 * 60 * 1000
        if (!inCooldown) {
          setShowFeedback(true)
          userTracker.markFeedbackShown?.()
        }
      }
    },
  })

  // Debug mode: force-show all overlays immediately
  useEffect(() => {
    if (debug && article.id) {
      setShowCommentNudge(true)
      setShowPostReading(true)
      setShowFeedback(true)
    }
  }, [debug, article.id])

  useEffect(() => {
    if (!article.id) return
    trackView(article.id)
  }, [article.id])

  useEffect(() => {
    if (!article.id) return
    getLikeStatus(article.id)
      .then(res => {
        setLiked(res.data?.liked ?? false)
        if (res.data?.like_count !== undefined) setLikeCount(res.data.like_count)
      })
      .catch(() => {})
  }, [article.id])

  useEffect(() => {
    if (!article.id) return
    getInitialSaveStatus(article.id, isLoggedIn)
      .then(isSaved => setSaved(isSaved))
      .catch(() => setSaved(false))
  }, [article.id, isLoggedIn])

  const handleLike = async () => {
    if (!article.id) return
    const wasLiked = liked
    setLiked(!wasLiked)
    setLikeCount(c => wasLiked ? c - 1 : c + 1)
    try {
      const res = await toggleLike(article.id)
      setLiked(res.data.liked)
      setLikeCount(res.data.like_count)
    } catch {
      setLiked(wasLiked)
      setLikeCount(c => wasLiked ? c + 1 : c - 1)
    }
  }

  const handleSave = async () => {
    if (!article) return
    if (!isLoggedIn) { setShowSaveGate(true); return }
    const wasSaved = saved
    setSaved(!wasSaved)
    setSavePending(true)
    try {
      const result = await toggleSaveArticle(article, true)
      setSaved(result.saved)
    } catch {
      setSaved(wasSaved)
    } finally {
      setSavePending(false)
    }
  }

  return (
    <>
      <ReadingProgress />

      {showSaveGate && <SaveGateModal onClose={() => setShowSaveGate(false)} />}

      {/* Comment nudge banner */}
      <CommentNudge
        visible={showCommentNudge}
        onDismiss={() => setShowCommentNudge(false)}
      />

      {/* Action bar before comments */}
      <div className="mt-8 pt-6" style={{ borderTop: "1px solid var(--border)" }}>
        <ActionBar article={article} liked={liked} likeCount={likeCount}
          saved={saved} savePending={savePending} onLike={handleLike} onSave={handleSave} />
      </div>

      {article.id && (
        <CommentsSection articleId={article.id} />
      )}

      {/* Post-reading overlay (Mango Bites + Mango Lens) */}
      <PostReadingOverlay
        visible={showPostReading}
        onDismiss={() => setShowPostReading(false)}
      />

      {/* Feedback survey overlay */}
      <FeedbackOverlay
        visible={showFeedback}
        articleId={article.id ?? ""}
        readingTime={readingTracker.readingTime}
        scrollDepth={readingTracker.scrollPercent}
        onDismiss={() => setShowFeedback(false)}
        onSubmit={() => {
          userTracker.markFeedbackSubmitted?.()
          setShowFeedback(false)
        }}
      />
    </>
  )
}

function LoadingFallback() {
  return (
    <div className="mt-8 pt-6" style={{ borderTop: "1px solid var(--border)" }}>
      <div className="flex gap-2">
        <div className="skeleton h-9 w-20 rounded-lg" />
        <div className="skeleton h-9 w-20 rounded-lg" />
        <div className="skeleton h-9 w-20 rounded-lg" />
      </div>
    </div>
  )
}

export default function ArticleClient({ article }: ArticleClientProps) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ArticleClientInner article={article} />
    </Suspense>
  )
}
