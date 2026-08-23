"use client"

import React, { useState } from "react"
import { X, LayoutGrid, Maximize2, AlignLeft } from "lucide-react"
import { getVideoThumbnail } from "@/lib/videoUtils"

interface EmbedItem {
  id: string
  title: string
  slug: string
  embedType: "video" | "mangobite"
  cover_image?: string
  hero_image_url?: string
  video_url?: string
  video_type?: string
  video_provider?: string
  video_duration?: number
  author_name?: string
  category_name?: string
  category_color?: string
  excerpt?: string
  short_story_content?: string
  published_at?: string
}

interface ContentEmbedPickerModalProps {
  item: EmbedItem
  onSelect: (display: "inline" | "card" | "large") => void
  onClose: () => void
}

const DISPLAY_OPTIONS = [
  {
    key: "inline" as const,
    label: "Inline",
    description: "Thumbnail + title, flows with text",
    icon: AlignLeft,
  },
  {
    key: "card" as const,
    label: "Card",
    description: "Compact card, centered in article",
    icon: LayoutGrid,
  },
  {
    key: "large" as const,
    label: "Large",
    description: "Full-width featured card",
    icon: Maximize2,
  },
]

export default function ContentEmbedPickerModal({ item, onSelect, onClose }: ContentEmbedPickerModalProps) {
  const [selected, setSelected] = useState<"inline" | "card" | "large">("card")
  const isVideo = item.embedType === "video"

  const thumbnail =
    item.embedType === "video"
      ? item.cover_image || (item.video_url ? getVideoThumbnail(item.video_url, item.video_provider) : null)
      : item.hero_image_url

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(4px)",
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--bg-surface)",
          borderRadius: "16px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          width: "100%",
          maxWidth: "480px",
          maxHeight: "85vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px 12px",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div>
            <h3 style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
              Embed as
            </h3>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "2px 0 0" }}>
              {isVideo ? "Mango Lens" : "Mango Bite"} — {item.title}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              padding: "6px",
              cursor: "pointer",
              color: "var(--text-muted)",
              borderRadius: "6px",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Display options */}
        <div style={{ padding: "16px 20px", overflowY: "auto", flex: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
            {DISPLAY_OPTIONS.map(opt => {
              const Icon = opt.icon
              const isActive = selected === opt.key

              return (
                <button
                  key={opt.key}
                  onClick={() => setSelected(opt.key)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "8px",
                    padding: "14px 10px",
                    borderRadius: "12px",
                    border: `2px solid ${isActive ? "var(--accent)" : "var(--border)"}`,
                    background: isActive ? "var(--accent-light)" : "var(--bg-subtle)",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  <Icon
                    size={22}
                    style={{ color: isActive ? "var(--accent)" : "var(--text-secondary)" }}
                  />
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: isActive ? "var(--accent)" : "var(--text-primary)",
                    }}
                  >
                    {opt.label}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      color: "var(--text-muted)",
                      textAlign: "center",
                      lineHeight: "1.3",
                    }}
                  >
                    {opt.description}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Preview */}
          <div style={{ marginTop: "16px" }}>
            <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: "8px" }}>
              Preview
            </div>
            <div
              style={{
                border: "1px solid var(--border)",
                borderRadius: "10px",
                overflow: "hidden",
                background: "var(--bg-subtle)",
              }}
            >
              {selected === "inline" && (
                <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 12px" }}>
                  <div
                    style={{
                      width: "64px",
                      height: "40px",
                      overflow: "hidden",
                      flexShrink: 0,
                      background: "var(--bg-muted)",
                    }}
                  >
                    {thumbnail && <img src={thumbnail} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  </div>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.title}
                  </span>
                </div>
              )}

              {selected === "card" && (
                <div style={{ maxWidth: "200px", margin: "0 auto" }}>
                  <div style={{ aspectRatio: "16/9", background: "var(--bg-muted)", position: "relative" }}>
                    {thumbnail && <img src={thumbnail} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  </div>
                  <div style={{ padding: "8px 0" }}>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)" }}>{item.title}</div>
                    <div style={{ fontSize: "10px", color: "var(--text-muted)", marginTop: "2px" }}>{item.author_name}</div>
                  </div>
                </div>
              )}

              {selected === "large" && (
                <div>
                  <div style={{ aspectRatio: "16/9", background: "var(--bg-muted)", position: "relative" }}>
                    {thumbnail && <img src={thumbnail} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                    {item.category_name && (
                      <div style={{ position: "absolute", top: "8px", left: "8px", padding: "2px 8px", fontSize: "10px", fontWeight: 700, background: item.category_color || "var(--accent)", color: "#fff" }}>
                        {item.category_name}
                      </div>
                    )}
                  </div>
                  <div style={{ padding: "10px 0" }}>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>{item.title}</div>
                    <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>{item.author_name}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "8px",
            padding: "12px 20px",
            borderTop: "1px solid var(--border)",
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "8px 16px",
              borderRadius: "8px",
              border: "1px solid var(--border)",
              background: "var(--bg-surface)",
              color: "var(--text-secondary)",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={() => onSelect(selected)}
            style={{
              padding: "8px 20px",
              borderRadius: "8px",
              border: "none",
              background: "var(--accent)",
              color: "#fff",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Insert Embed
          </button>
        </div>
      </div>
    </div>
  )
}
