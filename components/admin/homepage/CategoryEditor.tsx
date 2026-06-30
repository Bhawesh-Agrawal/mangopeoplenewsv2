"use client"

import { useState } from "react"
import Image from "next/image"
import {
  DndContext, closestCenter, PointerSensor, TouchSensor,
  useSensor, useSensors, DragOverlay,
  type DragEndEvent, type DragStartEvent,
} from "@dnd-kit/core"
import {
  arrayMove, SortableContext, verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  GripVertical, X, ChevronDown, ChevronRight, Plus, Loader2,
  AlertTriangle, Check, Save,
} from "lucide-react"
import { cloudinaryCropUrl } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import { removeCategoryPin, reorderCategories, type CategoryPin } from "@/lib/api/adminHome"
import type { Category } from "@/lib/types"

interface CategoryEditorProps {
  categories: Category[]
  categoryPins: CategoryPin[]
  onPinsChange: (pins: CategoryPin[]) => void
  onCategoriesReorder: (categories: Category[]) => void
  onAddArticle: (categoryId: string) => void
}

function SortableCategorySection({
  category,
  pins,
  index,
  onAdd,
  onRemovePin,
  isExpanded,
  onToggle,
}: {
  category: Category
  pins: CategoryPin[]
  index: number
  onAdd: () => void
  onRemovePin: (pinId: string) => void
  isExpanded: boolean
  onToggle: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: category.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 50 : 1,
    border: "1px solid var(--border)",
  }

  return (
    <div ref={setNodeRef} style={style}
      className="rounded-xl overflow-hidden touch-manipulation">
      <div className="flex items-center gap-2 px-3 py-3" style={{ background: "var(--bg)" }}>
        <button {...attributes} {...listeners}
          className="flex-shrink-0 p-2 rounded-lg cursor-grab active:cursor-grabbing min-w-[44px] min-h-[44px] flex items-center justify-center"
          style={{ color: "var(--text-muted)", touchAction: "none" }}
          aria-label="Drag to reorder category">
          <GripVertical size={16} />
        </button>

        <button onClick={onToggle} className="flex items-center gap-2 flex-1 min-w-0 text-left">
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: category.color }} />
          <p className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>
            {category.name}
          </p>
          {pins.length > 0 && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0"
              style={{ background: category.color + "20", color: category.color }}>
              {pins.length} pinned
            </span>
          )}
          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        <button onClick={onAdd}
          className="flex-shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors hover:bg-[var(--bg-subtle)] min-h-[36px]"
          style={{ border: "1px solid var(--border)", color: "var(--accent)" }}>
          <Plus size={12} />
        </button>
      </div>

      {isExpanded && (
        <div className="px-3 pb-3 space-y-1.5" style={{ borderTop: "1px solid var(--border)" }}>
          {pins.length === 0 ? (
            <p className="text-xs py-3 text-center" style={{ color: "var(--text-muted)" }}>
              No featured article. Tap + to pin one.
            </p>
          ) : (
            pins.map(pin => (
              <div key={pin.id} className="flex items-center gap-2 py-2 px-2 rounded-lg" style={{ background: "var(--bg-surface)" }}>
                <div className="w-10 h-6 rounded flex-shrink-0 overflow-hidden"
                  style={{ ...applyCropStyle(pin.cover_crop ?? null).container, aspectRatio: "16/9" }}>
                  {pin.cover_image ? (
                    <Image src={cloudinaryCropUrl(pin.cover_image, pin.cover_crop ?? null, 80, 45)} alt=""
                      className="w-full h-full object-cover" style={applyCropStyle(pin.cover_crop ?? null).img}
                      width={40} height={24} unoptimized sizes="40px" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[8px] font-bold"
                      style={{ background: "var(--bg-subtle)", color: "var(--text-muted)" }}>No img</div>
                  )}
                </div>
                <p className="text-xs font-semibold truncate flex-1" style={{ color: "var(--text-primary)" }}>
                  {pin.title}
                </p>
                <button onClick={() => onRemovePin(pin.id)}
                  className="flex-shrink-0 p-1.5 rounded-lg transition-colors hover:bg-[var(--bg-subtle)] min-w-[32px] min-h-[32px] flex items-center justify-center"
                  style={{ color: "var(--text-muted)" }}>
                  <X size={12} />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default function CategoryEditor({ categories, categoryPins, onPinsChange, onCategoriesReorder, onAddArticle }: CategoryEditorProps) {
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set())
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  )

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message })
    setTimeout(() => setNotice(null), 4000)
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id))
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(10)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = categories.findIndex(c => c.id === active.id)
    const newIndex = categories.findIndex(c => c.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    onCategoriesReorder(arrayMove(categories, oldIndex, newIndex))
  }

  const handleToggle = (catId: string) => {
    setExpandedCats(prev => {
      const next = new Set(prev)
      if (next.has(catId)) next.delete(catId)
      else next.add(catId)
      return next
    })
  }

  const handleRemovePin = async (pinId: string) => {
    try {
      await removeCategoryPin(pinId)
      onPinsChange(categoryPins.filter(p => p.id !== pinId))
      showNotice("success", "Category pin removed")
    } catch {
      showNotice("error", "Failed to remove pin")
    }
  }

  const handleSaveOrder = async () => {
    setSaving(true)
    try {
      const cats = categories.map((c, i) => ({ id: c.id, sort_order: i }))
      await reorderCategories(cats)
      showNotice("success", "Category order saved")
    } catch {
      showNotice("error", "Failed to save category order")
    } finally {
      setSaving(false)
    }
  }

  const pinsByCategory = new Map<string, CategoryPin[]>()
  for (const pin of categoryPins) {
    const existing = pinsByCategory.get(pin.category_id) || []
    existing.push(pin)
    pinsByCategory.set(pin.category_id, existing)
  }

  const activeCategory = activeId ? categories.find(c => c.id === activeId) : null

  return (
    <div className="space-y-4">
      {notice && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
          style={{
            background: notice.type === "success" ? "rgba(22,163,74,0.08)" : "rgba(185,28,28,0.07)",
            border: notice.type === "success" ? "1px solid rgba(22,163,74,0.2)" : "1px solid rgba(185,28,28,0.12)",
            color: notice.type === "success" ? "#16a34a" : "var(--breaking)",
          }}>
          {notice.type === "success" ? <Check size={14} /> : <AlertTriangle size={14} />}
          {notice.message}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold">Category Sections</p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Drag to reorder sections. Tap + to pin an article.
          </p>
        </div>
        <button onClick={handleSaveOrder} disabled={saving}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50 min-h-[44px]"
          style={{ background: "var(--accent)", color: "#fff" }}>
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Saving\u2026" : "Save Order"}
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter}
        onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <SortableContext items={categories.map(c => c.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {categories.map((cat, i) => (
              <SortableCategorySection
                key={cat.id}
                category={cat}
                pins={pinsByCategory.get(cat.id) || []}
                index={i}
                onAdd={() => onAddArticle(cat.id)}
                onRemovePin={handleRemovePin}
                isExpanded={expandedCats.has(cat.id)}
                onToggle={() => handleToggle(cat.id)}
              />
            ))}
          </div>
        </SortableContext>

        <DragOverlay dropAnimation={null}>
          {activeCategory && (
            <div className="flex items-center gap-2 px-3 py-3 rounded-xl"
              style={{
                background: "var(--bg)",
                border: "2px solid var(--accent)",
                boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                transform: "rotate(1deg)",
              }}>
              <GripVertical size={16} style={{ color: "var(--text-muted)" }} />
              <div className="w-3 h-3 rounded-full" style={{ background: activeCategory.color }} />
              <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                {activeCategory.name}
              </p>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
