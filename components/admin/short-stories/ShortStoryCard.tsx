"use client"

import { useState } from "react"
import Image from "next/image"
import {
  ImageIcon, Pencil, Check, X, RefreshCw, Trash2,
  ExternalLink, Clock, Eye,
} from "lucide-react"
import { cloudinaryUrl, timeAgo } from "@/lib/utils"
import type { ShortStory } from "@/types/shortStory"

function isHtmlContent(content: string): boolean {
  return /<[a-z][\s\S]*>/i.test(content)
}

function parseBullets(content: string): string[] {
  return content
    .split(/\s*[•\u2022\u25CF\u25AA]\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
}

interface FailureInfo {
  label: string
  detail: string
}

function getFailureMessage(failureReason: string | null): FailureInfo {
  if (failureReason === "target_rate_limited") {
    return {
      label: "Rate Limited",
      detail: "This website is temporarily blocking requests. Please try again later.",
    }
  }
  return {
    label: "Failed",
    detail: failureReason ?? "unknown",
  }
}

interface ShortStoryCardProps {
  story: ShortStory
  mode: "preview" | "pending" | "published"
  onEditImage?: (story: ShortStory) => void
  onEditStory?: (story: ShortStory) => void
  onApprove?: (story: ShortStory) => void
  onReject?: (story: ShortStory) => void
  onRetry?: (story: ShortStory) => void
  onDelete?: (story: ShortStory) => void
}

export default function ShortStoryCard({
  story,
  mode,
  onEditImage,
  onEditStory,
  onApprove,
  onReject,
  onRetry,
  onDelete,
}: ShortStoryCardProps) {
  const [imgError, setImgError] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  const isExtracting = story.extraction_status === "pending"
  const isFailed = story.extraction_status === "failed"
  const isPartial = story.extraction_status === "partial"

  return (
    <div
      className="w-full max-w-[360px] rounded-2xl overflow-hidden flex flex-col"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
      }}
    >
      {/* Hero Image — 25-30% of card height */}
      <div
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: "16/9", background: "var(--bg-subtle)" }}
      >
        {isExtracting ? (
          <div className="absolute inset-0 skeleton" />
        ) : story.hero_image_url && !imgError ? (
          <Image
            src={cloudinaryUrl(story.hero_image_url, 720, 405)}
            alt={story.title}
            fill
            sizes="360px"
            className="object-cover"
            unoptimized
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageIcon size={32} style={{ color: "var(--text-faint)" }} />
          </div>
        )}

        {/* Extraction status badge */}
        {(isFailed || isPartial) && (
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            <div
              className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
              style={{
                background: isFailed ? "rgba(185,28,28,0.9)" : "rgba(200,130,10,0.9)",
                color: "#fff",
              }}
            >
              {isFailed ? getFailureMessage(story.failure_reason).label : "Partial"}
            </div>
            {isFailed && story.failure_reason && (
              <div
                className="px-2 py-1 rounded-lg text-[9px] leading-tight max-w-[200px]"
                style={{
                  background: "rgba(0,0,0,0.85)",
                  color: "rgba(255,255,255,0.9)",
                }}
              >
                {getFailureMessage(story.failure_reason).detail}
              </div>
            )}
          </div>
        )}

        {story.extraction_status === "success" && story.admin_status === "approved" && (
          <div
            className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold"
            style={{ background: "rgba(21,128,61,0.9)", color: "#fff" }}
          >
            Published
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Title */}
        {isExtracting ? (
          <div className="h-5 w-3/4 rounded skeleton mb-2" />
        ) : (
          <h3
            className="text-lg font-bold leading-tight line-clamp-2"
            style={{ color: "var(--text-primary)" }}
          >
            {story.title}
          </h3>
        )}

        {/* Short story content */}
        {isExtracting ? (
          <div className="mt-2 space-y-1.5">
            <div className="h-3 w-full rounded skeleton" />
            <div className="h-3 w-5/6 rounded skeleton" />
            <div className="h-3 w-4/6 rounded skeleton" />
          </div>
        ) : story.short_story_content ? (
          <div className="mt-2 line-clamp-5">
            {isHtmlContent(story.short_story_content) ? (
              <div
                className="text-sm leading-relaxed story-content-preview"
                style={{
                  color: "var(--text-secondary)",
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                }}
                dangerouslySetInnerHTML={{ __html: story.short_story_content }}
              />
            ) : (
              parseBullets(story.short_story_content).map((line, i) => (
                <p
                  key={i}
                  className="text-sm leading-relaxed flex gap-1.5"
                  style={{
                    color: "var(--text-secondary)",
                    wordBreak: "break-word",
                    overflowWrap: "break-word",
                  }}
                >
                  <span className="flex-shrink-0" style={{ color: "var(--accent)" }}>•</span>
                  <span>{line}</span>
                </p>
              ))
            )}
          </div>
        ) : (
          <p className="text-sm mt-2 italic" style={{ color: "var(--text-faint)" }}>
            No story generated
          </p>
        )}

        {/* Source domain */}
        <div className="mt-auto pt-3 flex items-center gap-1.5">
          <ExternalLink size={10} style={{ color: "var(--text-faint)" }} />
          <a
            href={story.source_url}
            target="_blank"
            rel="nofollow noopener noreferrer"
            className="text-[11px] hover:underline"
            style={{ color: "var(--text-faint)" }}
          >
            {story.source_domain}
          </a>
          {story.created_at && (
            <span className="text-[11px] ml-auto flex items-center gap-1" style={{ color: "var(--text-faint)" }}>
              <Clock size={10} />
              {timeAgo(story.created_at)}
            </span>
          )}
        </div>
      </div>

      {/* Action bar — admin only */}
      {mode !== "preview" && (
        <div
          className="flex items-center gap-1 px-4 py-2.5"
          style={{ borderTop: "1px solid var(--border-muted)" }}
        >
          {onEditImage && (
            <button
              onClick={() => onEditImage(story)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
              title="Edit image"
            >
              <ImageIcon size={15} style={{ color: "var(--text-muted)" }} />
            </button>
          )}
          {onEditStory && story.short_story_content && (
            <button
              onClick={() => onEditStory(story)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
              title="Edit text"
            >
              <Pencil size={15} style={{ color: "var(--text-muted)" }} />
            </button>
          )}

          {mode === "pending" && onApprove && (
            <button
              onClick={() => onApprove(story)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
              title="Approve"
            >
              <Check size={15} style={{ color: "var(--positive)" }} />
            </button>
          )}
          {mode === "pending" && onReject && (
            <button
              onClick={() => onReject(story)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
              title="Reject"
            >
              <X size={15} style={{ color: "var(--breaking)" }} />
            </button>
          )}
          {mode === "pending" && onRetry && (isFailed || isPartial) && (
            <button
              onClick={() => onRetry(story)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
              title="Retry extraction"
            >
              <RefreshCw size={15} style={{ color: "var(--accent)" }} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(story)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors ml-auto"
              title="Delete"
            >
              <Trash2 size={15} style={{ color: "var(--text-faint)" }} />
            </button>
          )}
          <button
            onClick={() => setPreviewOpen(true)}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
            title="Preview on mobile"
          >
            <Eye size={15} style={{ color: "var(--text-muted)" }} />
          </button>
        </div>
      )}

      {/* Full-screen mobile preview overlay */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={() => setPreviewOpen(false)}
        >
          <div className="relative">
            {/* Phone frame */}
            <div
              className="rounded-[2rem] overflow-hidden shadow-2xl"
              style={{
                width: "375px",
                height: "667px",
                border: "8px solid #1a1a1a",
                background: "var(--bg)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Status bar */}
              <div className="h-6 w-full" style={{ background: "var(--bg-surface)" }} />

              {/* Story card */}
              <div className="h-[calc(100%-24px)] overflow-y-auto p-3">
                <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
                  {/* Image */}
                  <div className="relative w-full" style={{ aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
                    {story.hero_image_url && !imgError ? (
                      <Image
                        src={cloudinaryUrl(story.hero_image_url, 720, 405)}
                        alt={story.title}
                        fill
                        sizes="351px"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ImageIcon size={28} style={{ color: "var(--text-faint)" }} />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-3">
                    <h3 className="text-base font-bold leading-tight" style={{ color: "var(--text-primary)" }}>
                      {story.title}
                    </h3>
                    {story.short_story_content && (
                      <div className="mt-2">
                        {isHtmlContent(story.short_story_content) ? (
                          <div
                            className="text-[13px] leading-relaxed story-content-preview"
                            style={{
                              color: "var(--text-secondary)",
                              wordBreak: "break-word",
                              overflowWrap: "break-word",
                            }}
                            dangerouslySetInnerHTML={{ __html: story.short_story_content }}
                          />
                        ) : (
                          parseBullets(story.short_story_content).map((line, i) => (
                            <p
                              key={i}
                              className="text-[13px] leading-relaxed flex gap-1.5"
                              style={{
                                color: "var(--text-secondary)",
                                wordBreak: "break-word",
                                overflowWrap: "break-word",
                              }}
                            >
                              <span className="flex-shrink-0" style={{ color: "var(--accent)" }}>•</span>
                              <span>{line}</span>
                            </p>
                          ))
                        )}
                      </div>
                    )}
                    <div className="mt-3 flex items-center gap-1">
                      <ExternalLink size={9} style={{ color: "var(--text-faint)" }} />
                      <span className="text-[10px]" style={{ color: "var(--text-faint)" }}>
                        {story.source_domain}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Close hint */}
            <p className="text-center text-xs mt-3" style={{ color: "rgba(255,255,255,0.6)" }}>
              Tap anywhere to close
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
