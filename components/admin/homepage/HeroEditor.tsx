"use client"

import { useState } from "react"
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, TouchSensor,
  useSensor, useSensors, DragOverlay, type DragEndEvent, type DragStartEvent,
} from "@dnd-kit/core"
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { Plus, Loader2, AlertTriangle, Check, Save } from "lucide-react"
import { SortableCard, DragOverlayCard } from "@/components/admin/homepage/SortableCard"
import { reorderHeroPins, removeHeroPin, type HeroPin } from "@/lib/api/adminHome"

function getPositionLabel(index: number): string {
  if (index === 0) return "Main Story"
  return `Sidebar #${index}`
}

interface HeroEditorProps {
  heroPins: HeroPin[]
  onPinsChange: (pins: HeroPin[]) => void
  onAddArticle: () => void
}

export default function HeroEditor({ heroPins, onPinsChange, onAddArticle }: HeroEditorProps) {
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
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
    const oldIndex = heroPins.findIndex(p => p.id === active.id)
    const newIndex = heroPins.findIndex(p => p.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    onPinsChange(arrayMove(heroPins, oldIndex, newIndex))
  }

  const handleRemove = async (pinId: string) => {
    try {
      await removeHeroPin(pinId)
      onPinsChange(heroPins.filter(p => p.id !== pinId))
      showNotice("success", "Hero pin removed")
    } catch {
      showNotice("error", "Failed to remove pin")
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const pins = heroPins.map((p, i) => ({ id: p.id, position: i }))
      await reorderHeroPins(pins)
      showNotice("success", "Hero lineup saved")
    } catch {
      showNotice("error", "Failed to save order")
    } finally {
      setSaving(false)
    }
  }

  const activePin = activeId ? heroPins.find(p => p.id === activeId) : null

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
          <p className="text-sm font-bold">Hero Lineup</p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {heroPins.length} of 9 slots filled. Drag to reorder.
          </p>
        </div>
        <button onClick={onAddArticle}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-80 min-h-[44px]"
          style={{ background: "var(--accent)", color: "#fff" }}>
          <Plus size={13} /> Add Article
        </button>
      </div>

      {heroPins.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 rounded-xl" style={{ border: "2px dashed var(--border)" }}>
          <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>No articles pinned to the hero yet</p>
          <p className="text-xs" style={{ color: "var(--text-muted)", opacity: 0.7 }}>
            Click &quot;Add Article&quot; to feature an article on the homepage.
          </p>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter}
          onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <SortableContext items={heroPins.map(p => p.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {heroPins.map((pin, i) => (
                <SortableCard
                  key={pin.id}
                  id={pin.id}
                  title={pin.title}
                  coverImage={pin.cover_image}
                  coverCrop={pin.cover_crop}
                  categoryName={pin.category_name}
                  categoryColor={pin.category_color}
                  positionLabel={getPositionLabel(i)}
                  isMainStory={i === 0}
                  onRemove={() => handleRemove(pin.id)}
                />
              ))}
            </div>
          </SortableContext>

          <DragOverlay dropAnimation={null}>
            {activePin && activeId && (
              <DragOverlayCard
                title={activePin.title}
                coverImage={activePin.cover_image}
                coverCrop={activePin.cover_crop}
                categoryName={activePin.category_name}
                categoryColor={activePin.category_color}
                positionLabel={getPositionLabel(heroPins.findIndex(p => p.id === activeId))}
                isMainStory={heroPins.findIndex(p => p.id === activeId) === 0}
              />
            )}
          </DragOverlay>
        </DndContext>
      )}

      {heroPins.length > 1 && (
        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50 min-h-[44px]"
          style={{ background: "var(--accent)", color: "#fff" }}>
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {saving ? "Saving\u2026" : "Save Order"}
        </button>
      )}
    </div>
  )
}
