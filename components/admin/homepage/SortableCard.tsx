"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, X, Star } from "lucide-react"
import Image from "next/image"
import { cloudinaryCropUrl } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import type { CoverCrop } from "@/lib/types"

interface SortableCardProps {
  id: string
  title: string
  coverImage: string | null
  coverCrop?: CoverCrop | null
  categoryName?: string
  categoryColor?: string
  positionLabel: string
  isMainStory?: boolean
  onRemove?: () => void
}

export function SortableCard({
  id,
  title,
  coverImage,
  coverCrop,
  categoryName,
  categoryColor,
  positionLabel,
  isMainStory = false,
  onRemove,
}: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 50 : 1,
  }

  const crop = coverCrop ?? null

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: isMainStory ? "var(--accent-light)" : "var(--bg)",
        border: isMainStory ? "2px solid var(--accent)" : "1px solid var(--border)",
      }}
      className="flex items-center gap-3 px-3 py-3 rounded-xl transition-colors touch-manipulation"
    >
      <button
        {...attributes}
        {...listeners}
        className="flex-shrink-0 p-2 rounded-lg cursor-grab active:cursor-grabbing min-w-[44px] min-h-[44px] flex items-center justify-center"
        style={{ color: "var(--text-muted)", touchAction: "none" }}
        aria-label="Drag to reorder"
      >
        <GripVertical size={18} />
      </button>

      <div
        className="w-16 h-10 rounded-lg flex-shrink-0 overflow-hidden relative"
        style={{ ...applyCropStyle(crop).container, aspectRatio: "16/9" }}
      >
        {coverImage ? (
          <Image
            src={cloudinaryCropUrl(coverImage, crop, 128, 72)}
            alt=""
            className="w-full h-full object-cover"
            style={applyCropStyle(crop).img}
            width={64} height={40} unoptimized sizes="64px"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-[9px] font-bold"
            style={{ background: "var(--bg-subtle)", color: "var(--text-muted)" }}
          >
            No img
          </div>
        )}
        {isMainStory && (
          <div
            className="absolute top-0.5 left-0.5 p-0.5 rounded"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            <Star size={8} fill="currentColor" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-semibold truncate leading-tight"
          style={{ color: "var(--text-primary)" }}
        >
          {title}
        </p>
        <div className="flex items-center gap-2 mt-1">
          {categoryName && (
            <span
              className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
              style={{ background: (categoryColor ?? "#888") + "20", color: categoryColor ?? "#888" }}
            >
              {categoryName}
            </span>
          )}
          <span
            className="text-[10px] font-bold px-1.5 py-0.5 rounded"
            style={{
              background: isMainStory ? "var(--accent)" : "var(--bg-subtle)",
              color: isMainStory ? "#fff" : "var(--text-muted)",
            }}
          >
            {positionLabel}
          </span>
        </div>
      </div>

      {onRemove && (
        <button
          onClick={onRemove}
          className="flex-shrink-0 p-2 rounded-lg transition-colors hover:bg-[var(--bg-subtle)] min-w-[44px] min-h-[44px] flex items-center justify-center"
          style={{ color: "var(--text-muted)" }}
          aria-label="Remove"
        >
          <X size={15} />
        </button>
      )}
    </div>
  )
}

export function DragOverlayCard({
  title,
  coverImage,
  coverCrop,
  categoryName,
  categoryColor,
  positionLabel,
  isMainStory = false,
}: Omit<SortableCardProps, "id" | "onRemove">) {
  const crop = coverCrop ?? null

  return (
    <div
      style={{
        background: isMainStory ? "var(--accent-light)" : "var(--bg)",
        border: isMainStory ? "2px solid var(--accent)" : "1px solid var(--border)",
        boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
        transform: "rotate(2deg)",
        width: "100%",
      }}
      className="flex items-center gap-3 px-3 py-3 rounded-xl"
    >
      <div className="flex-shrink-0 p-2 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center" style={{ color: "var(--text-muted)" }}>
        <GripVertical size={18} />
      </div>

      <div
        className="w-16 h-10 rounded-lg flex-shrink-0 overflow-hidden"
        style={{ ...applyCropStyle(crop).container, aspectRatio: "16/9" }}
      >
        {coverImage ? (
          <Image src={cloudinaryCropUrl(coverImage, crop, 128, 72)} alt="" className="w-full h-full object-cover" style={applyCropStyle(crop).img} width={64} height={40} unoptimized sizes="64px" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[9px] font-bold" style={{ background: "var(--bg-subtle)", color: "var(--text-muted)" }}>No img</div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate leading-tight" style={{ color: "var(--text-primary)" }}>{title}</p>
        <div className="flex items-center gap-2 mt-1">
          {categoryName && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: (categoryColor ?? "#888") + "20", color: categoryColor ?? "#888" }}>{categoryName}</span>
          )}
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: isMainStory ? "var(--accent)" : "var(--bg-subtle)", color: isMainStory ? "#fff" : "var(--text-muted)" }}>{positionLabel}</span>
        </div>
      </div>
    </div>
  )
}
