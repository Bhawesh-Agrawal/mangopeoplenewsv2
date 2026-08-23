import { Node, mergeAttributes } from "@tiptap/core"
import { ReactNodeViewRenderer, NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react"
import React, { useState, useEffect, useRef } from "react"
import { Trash2, ArrowLeftRight, LayoutGrid, AlignLeft, Maximize2, ChevronDown } from "lucide-react"

export interface ContentEmbedAttrs {
  embedType: "video" | "mangobite"
  contentId: string
  slug: string
  display: "inline" | "card" | "large"
  title: string
  thumbnail: string
  videoUrl: string
  videoType: string
  videoProvider: string
  duration: number
  category: string
  categoryColor: string
  author: string
  publishedAt: string
}

const FORMAT_OPTIONS = [
  { key: "inline" as const, label: "Inline", icon: AlignLeft },
  { key: "card" as const, label: "Card", icon: LayoutGrid },
  { key: "large" as const, label: "Large", icon: Maximize2 },
]

function ContentEmbedNodeView({ node, deleteNode, updateAttributes, getPos }: ReactNodeViewProps) {
  const attrs = node.attrs as ContentEmbedAttrs
  const isVideo = attrs.embedType === "video"
  const [formatOpen, setFormatOpen] = useState(false)
  const formatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!formatOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (formatRef.current && !formatRef.current.contains(e.target as globalThis.Node)) {
        setFormatOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [formatOpen])

  const handleDelete = () => {
    deleteNode()
  }

  const handleFormatChange = (newDisplay: ContentEmbedAttrs["display"]) => {
    updateAttributes({ display: newDisplay })
    setFormatOpen(false)
  }

  const handleChangeContent = () => {
    const pos = typeof getPos === "function" ? getPos() : null
    window.dispatchEvent(
      new CustomEvent("embed:replace", {
        detail: { pos, currentAttrs: { ...attrs } },
      })
    )
  }

  return (
    <NodeViewWrapper as="div" data-embed-node="true">
      <div
        className="content-embed-preview"
        contentEditable={false}
        style={{
          border: "2px dashed var(--border)",
          borderRadius: "12px",
          margin: "12px 0",
          background: isVideo ? "rgba(59,130,246,0.04)" : "rgba(245,158,11,0.04)",
        }}
      >
        {/* Preview card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "12px 16px",
            cursor: "default",
            userSelect: "none",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              background: isVideo ? "rgba(59,130,246,0.1)" : "rgba(245,158,11,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontSize: "18px",
            }}
          >
            {isVideo ? "🎬" : "📖"}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: isVideo ? "#3b82f6" : "#f59e0b", marginBottom: "2px" }}>
              {isVideo ? "Mango Lens" : "Mango Bite"} — {attrs.display}
            </div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {attrs.title || "Untitled embed"}
            </div>
            {attrs.author && (
              <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                {attrs.author}{attrs.category ? ` · ${attrs.category}` : ""}
              </div>
            )}
          </div>
          {attrs.thumbnail && (
            <img
              src={attrs.thumbnail}
              alt=""
              style={{ width: "60px", height: "34px", objectFit: "cover", borderRadius: "6px", flexShrink: 0 }}
            />
          )}
        </div>

        {/* Action bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "2px",
            padding: "4px 8px",
            borderTop: "1px solid var(--border)",
            background: "var(--bg-subtle)",
            borderBottomLeftRadius: "10px",
            borderBottomRightRadius: "10px",
          }}
        >
          {/* Format dropdown */}
          <div ref={formatRef} style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setFormatOpen(!formatOpen)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 8px",
                borderRadius: "6px",
                border: "none",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer",
                background: formatOpen ? "var(--accent-light)" : "transparent",
                color: formatOpen ? "var(--accent)" : "var(--text-secondary)",
                transition: "all 0.15s",
              }}
            >
              <LayoutGrid size={12} />
              Format
              <ChevronDown size={10} style={{ transform: formatOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
            </button>
            {formatOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  marginTop: "4px",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  zIndex: 50,
                  minWidth: "140px",
                  padding: "4px",
                  overflow: "hidden",
                }}
              >
                {FORMAT_OPTIONS.map(opt => {
                  const Icon = opt.icon
                  const isActive = attrs.display === opt.key
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleFormatChange(opt.key)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        width: "100%",
                        padding: "6px 10px",
                        borderRadius: "6px",
                        border: "none",
                        fontSize: "12px",
                        fontWeight: isActive ? 600 : 400,
                        cursor: "pointer",
                        background: isActive ? "var(--accent-light)" : "transparent",
                        color: isActive ? "var(--accent)" : "var(--text-primary)",
                        textAlign: "left",
                        transition: "background 0.1s",
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) e.currentTarget.style.background = "var(--bg-subtle)"
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) e.currentTarget.style.background = "transparent"
                      }}
                    >
                      <Icon size={13} />
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Separator */}
          <div style={{ width: "1px", height: "16px", background: "var(--border)", margin: "0 4px" }} />

          {/* Change content */}
          <button
            type="button"
            onClick={handleChangeContent}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 8px",
              borderRadius: "6px",
              border: "none",
              fontSize: "11px",
              fontWeight: 600,
              cursor: "pointer",
              background: "transparent",
              color: "var(--text-secondary)",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg-subtle)"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent"
            }}
          >
            <ArrowLeftRight size={12} />
            Change Content
          </button>

          {/* Separator */}
          <div style={{ width: "1px", height: "16px", background: "var(--border)", margin: "0 4px" }} />

          {/* Delete */}
          <button
            type="button"
            onClick={handleDelete}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 8px",
              borderRadius: "6px",
              border: "none",
              fontSize: "11px",
              fontWeight: 600,
              cursor: "pointer",
              background: "transparent",
              color: "var(--text-secondary)",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.08)"
              e.currentTarget.style.color = "#ef4444"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent"
              e.currentTarget.style.color = "var(--text-secondary)"
            }}
          >
            <Trash2 size={12} />
            Delete
          </button>
        </div>
      </div>
    </NodeViewWrapper>
  )
}

const ContentEmbedNode = Node.create({
  name: "contentEmbed",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  inline: false,

  addAttributes() {
    return {
      embedType: {
        default: "video",
        parseHTML: (el) => el.getAttribute("data-embed-type") ?? "video",
        renderHTML: (attrs) => ({ "data-embed-type": attrs.embedType }),
      },
      contentId: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-content-id") ?? "",
        renderHTML: (attrs) => ({ "data-content-id": attrs.contentId }),
      },
      slug: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-slug") ?? "",
        renderHTML: (attrs) => ({ "data-slug": attrs.slug }),
      },
      display: {
        default: "card",
        parseHTML: (el) => el.getAttribute("data-display") ?? "card",
        renderHTML: (attrs) => ({ "data-display": attrs.display }),
      },
      title: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-title") ?? "",
        renderHTML: (attrs) => ({ "data-title": attrs.title }),
      },
      thumbnail: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-thumbnail") ?? "",
        renderHTML: (attrs) => ({ "data-thumbnail": attrs.thumbnail }),
      },
      videoUrl: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-video-url") ?? "",
        renderHTML: (attrs) => ({ "data-video-url": attrs.videoUrl }),
      },
      videoType: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-video-type") ?? "",
        renderHTML: (attrs) => ({ "data-video-type": attrs.videoType }),
      },
      videoProvider: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-video-provider") ?? "",
        renderHTML: (attrs) => ({ "data-video-provider": attrs.videoProvider }),
      },
      duration: {
        default: 0,
        parseHTML: (el) => Number(el.getAttribute("data-duration") ?? "0"),
        renderHTML: (attrs) => ({ "data-duration": String(attrs.duration) }),
      },
      category: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-category") ?? "",
        renderHTML: (attrs) => ({ "data-category": attrs.category }),
      },
      categoryColor: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-category-color") ?? "",
        renderHTML: (attrs) => ({ "data-category-color": attrs.categoryColor }),
      },
      author: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-author") ?? "",
        renderHTML: (attrs) => ({ "data-author": attrs.author }),
      },
      publishedAt: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-published") ?? "",
        renderHTML: (attrs) => ({ "data-published": attrs.publishedAt }),
      },
    }
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-embed-type": node.attrs.embedType,
        "data-content-id": node.attrs.contentId,
        "data-slug": node.attrs.slug,
        "data-display": node.attrs.display,
        "data-title": node.attrs.title,
        "data-thumbnail": node.attrs.thumbnail,
        "data-video-url": node.attrs.videoUrl,
        "data-video-type": node.attrs.videoType,
        "data-video-provider": node.attrs.videoProvider,
        "data-duration": String(node.attrs.duration),
        "data-category": node.attrs.category,
        "data-category-color": node.attrs.categoryColor,
        "data-author": node.attrs.author,
        "data-published": node.attrs.publishedAt,
        class: "content-embed-block",
      }),
    ]
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-embed-type][data-content-id]',
        getAttrs: (el) => {
          const element = el as HTMLElement
          return {
            embedType: element.getAttribute("data-embed-type") ?? "video",
            contentId: element.getAttribute("data-content-id") ?? "",
            slug: element.getAttribute("data-slug") ?? "",
            display: element.getAttribute("data-display") ?? "card",
            title: element.getAttribute("data-title") ?? "",
            thumbnail: element.getAttribute("data-thumbnail") ?? "",
            videoUrl: element.getAttribute("data-video-url") ?? "",
            videoType: element.getAttribute("data-video-type") ?? "",
            videoProvider: element.getAttribute("data-video-provider") ?? "",
            duration: Number(element.getAttribute("data-duration") ?? "0"),
            category: element.getAttribute("data-category") ?? "",
            categoryColor: element.getAttribute("data-category-color") ?? "",
            author: element.getAttribute("data-author") ?? "",
            publishedAt: element.getAttribute("data-published") ?? "",
          }
        },
      },
    ]
  },

  addNodeView() {
    return ReactNodeViewRenderer(ContentEmbedNodeView)
  },
})

export default ContentEmbedNode
