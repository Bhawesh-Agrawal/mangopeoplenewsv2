"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth/AuthContext"
import { getAdminCategories, createCategory, updateCategory, archiveCategory, restoreCategory } from "@/lib/api/categories"
import type { Category } from "@/lib/types"
import { Plus, Edit, Trash2, ChevronUp, ChevronDown, X, CheckCircle, AlertCircle, Loader, RotateCcw } from "lucide-react"

export default function AdminCategories() {
  const { user } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showArchiveModal, setShowArchiveModal] = useState(false)
  const [categoryToArchive, setCategoryToArchive] = useState<Category | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [archiving, setArchiving] = useState(false)
  const [formData, setFormData] = useState({ name: "", color: "#6366f1", sort_order: 0 })

  useEffect(() => { fetchCategories() }, [])

  const fetchCategories = async () => {
    try { setLoading(true); setError(null)
      const response = await getAdminCategories()
      if (response.success) {
        setCategories(response.data.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
      } else { setError("Unable to load categories. Please try again.") }
    } catch { setError("Connection failed. Please check your internet and try again.") }
    finally { setLoading(false) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true); setError(null)
    try {
      if (editingCategory) {
        const response = await updateCategory(editingCategory.id, formData)
        if (response.success) {
          setCategories(prev => prev.map(cat => cat.id === editingCategory.id ? response.data : cat).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
          setSuccess(`"${response.data.name}" has been updated successfully.`)
          setShowModal(false); setEditingCategory(null); resetForm()
        } else { setError(response.message || "Failed to update category.") }
      } else {
        const response = await createCategory(formData)
        if (response.success) {
          setCategories(prev => [...prev, response.data].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
          setSuccess(`"${response.data.name}" has been created successfully.`)
          setShowModal(false); resetForm()
        } else { setError(response.message || "Failed to create category.") }
      }
    } catch { setError("Operation failed. Please check your connection and try again.") }
    finally { setSubmitting(false) }
  }

  const handleArchive = async () => {
    if (!categoryToArchive) return
    setArchiving(true); setError(null)
    try {
      const response = await archiveCategory(categoryToArchive.id)
      if (response.success) {
        setCategories(prev => prev.map(cat => cat.id === categoryToArchive.id ? { ...cat, is_active: false } : cat))
        setSuccess(`"${categoryToArchive.name}" has been archived. It is now hidden from the public site.`)
        setShowArchiveModal(false); setCategoryToArchive(null)
      } else { setError(response.message || "Failed to archive category.") }
    } catch { setError("Archive failed. Please check your connection and try again.") }
    finally { setArchiving(false) }
  }

  const handleRestore = async (category: Category) => {
    setError(null)
    try {
      const response = await restoreCategory(category.id)
      if (response.success) {
        setCategories(prev => prev.map(cat => cat.id === category.id ? { ...cat, is_active: true } : cat))
        setSuccess(`"${category.name}" has been restored. It is now visible on the public site.`)
      } else { setError(response.message || "Failed to restore category.") }
    } catch { setError("Restore failed. Please check your connection and try again.") }
  }

  const handleMove = async (id: string, direction: "up" | "down") => {
    const index = categories.findIndex(cat => cat.id === id)
    if (direction === "up" && index > 0) {
      const newCategories = [...categories]; const temp = newCategories[index - 1].sort_order
      newCategories[index - 1].sort_order = newCategories[index].sort_order; newCategories[index].sort_order = temp
      setCategories(newCategories.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
      try { await updateCategory(id, { sort_order: newCategories[index].sort_order }); await updateCategory(newCategories[index - 1].id, { sort_order: newCategories[index - 1].sort_order }); setSuccess("Category order updated.") }
      catch { fetchCategories(); setError("Failed to update order.") }
    } else if (direction === "down" && index < categories.length - 1) {
      const newCategories = [...categories]; const temp = newCategories[index + 1].sort_order
      newCategories[index + 1].sort_order = newCategories[index].sort_order; newCategories[index].sort_order = temp
      setCategories(newCategories.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)))
      try { await updateCategory(id, { sort_order: newCategories[index].sort_order }); await updateCategory(newCategories[index + 1].id, { sort_order: newCategories[index + 1].sort_order }); setSuccess("Category order updated.") }
      catch { fetchCategories(); setError("Failed to update order.") }
    }
  }

  const resetForm = () => setFormData({ name: "", color: "#6366f1", sort_order: 0 })

  const openModal = (category?: Category) => {
    setError(null); setSuccess(null)
    if (category) { setEditingCategory(category); setFormData({ name: category.name, color: category.color, sort_order: category.sort_order || 0 }) }
    else { setEditingCategory(null); resetForm() }
    setShowModal(true)
  }

  const closeModals = () => { setShowModal(false); setShowArchiveModal(false); setEditingCategory(null); setCategoryToArchive(null); resetForm() }

  if (user?.role !== "super_admin") {
    return <div className="space-y-8 max-w-5xl"><div className="text-center py-20"><h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Access Denied</h2><p style={{ color: "var(--text-muted)" }}>You need super admin privileges to manage categories.</p></div></div>
  }

  const activeCategories = categories.filter(c => c.is_active !== false)
  const archivedCategories = categories.filter(c => c.is_active === false)

  return (
    <div className="space-y-8" style={{ maxWidth: "1280px" }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1" style={{ color: "var(--text-primary)" }}>Categories</h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Manage article categories and their order.</p>
          <div className="mt-3 p-3 rounded-lg text-sm" style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
            <strong>Note:</strong> Changes to categories may take time to reflect due to caching.
          </div>
        </div>
        <button onClick={() => openModal()} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors" style={{ background: "var(--accent)", color: "white" }}>
          <Plus size={16} /> Add Category
        </button>
      </div>

      {error && <div className="rounded-xl px-4 py-3 text-sm flex items-center gap-3" style={{ background: "rgba(185,28,28,0.06)", color: "var(--breaking)", border: "1px solid rgba(185,28,28,0.15)" }}><AlertCircle size={16} />{error}</div>}
      {success && <div className="rounded-xl px-4 py-3 text-sm flex items-center gap-3" style={{ background: "rgba(34,197,94,0.06)", color: "#16a34a", border: "1px solid rgba(34,197,94,0.15)" }}><CheckCircle size={16} />{success}</div>}

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 rounded-xl" style={{ background: "var(--bg-subtle)" }} />)}</div>
      ) : (
        <>
          {/* Active Categories */}
          <div className="space-y-4">
            {activeCategories.map((category, index) => (
              <div key={category.id} className="flex items-center justify-between p-4 rounded-xl" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
                <div className="flex items-center gap-4">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }} />
                  <div>
                    <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>{category.name}</h3>
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>{category.article_count} articles {"\u2022"} Order: {category.sort_order}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleMove(category.id, "up")} disabled={index === 0} className="p-1 rounded disabled:opacity-50" style={{ background: "var(--bg-subtle)" }}><ChevronUp size={16} /></button>
                  <button onClick={() => handleMove(category.id, "down")} disabled={index === activeCategories.length - 1} className="p-1 rounded disabled:opacity-50" style={{ background: "var(--bg-subtle)" }}><ChevronDown size={16} /></button>
                  <button onClick={() => openModal(category)} className="p-2 rounded" style={{ background: "var(--bg-subtle)" }}><Edit size={16} /></button>
                  <button onClick={() => { setCategoryToArchive(category); setShowArchiveModal(true) }} className="p-2 rounded text-red-500" style={{ background: "var(--bg-subtle)" }}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>

          {/* Archived Categories */}
          {archivedCategories.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--text-muted)" }}>Archived Categories</h2>
              <div className="space-y-3">
                {archivedCategories.map((category) => (
                  <div key={category.id} className="flex items-center justify-between p-4 rounded-xl" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", opacity: 0.7 }}>
                    <div className="flex items-center gap-4">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }} />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>{category.name}</h3>
                          <span className="px-2 py-0.5 text-xs font-medium rounded" style={{ background: "rgba(107,114,128,0.15)", color: "#6b7280" }}>Archived</span>
                        </div>
                        <p className="text-sm" style={{ color: "var(--text-muted)" }}>{category.article_count} articles</p>
                      </div>
                    </div>
                    <button onClick={() => handleRestore(category)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium" style={{ background: "var(--bg-subtle)", color: "var(--text-secondary)" }}>
                      <RotateCcw size={14} /> Restore
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="rounded-xl p-6 w-full max-w-md mx-4" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{editingCategory ? "Edit Category" : "Add Category"}</h3>
              <button onClick={() => setShowModal(false)} style={{ color: "var(--text-muted)" }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg" style={{ background: "var(--bg)", borderColor: "var(--border)", color: "var(--text-primary)" }} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>Color</label>
                <input type="color" value={formData.color} onChange={e => setFormData(prev => ({ ...prev, color: e.target.value }))}
                  className="w-full h-10 border rounded-lg" style={{ borderColor: "var(--border)" }} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--text-primary)" }}>Sort Order</label>
                <input type="number" value={formData.sort_order} onChange={e => setFormData(prev => ({ ...prev, sort_order: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border rounded-lg" style={{ background: "var(--bg)", borderColor: "var(--border)", color: "var(--text-primary)" }} />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={submitting}
                  className="flex-1 px-4 py-2 rounded-lg text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                  style={{ background: "var(--accent)" }}>
                  {submitting && <Loader size={16} className="animate-spin" />}
                  {editingCategory ? "Update Category" : "Create Category"}
                </button>
                <button type="button" onClick={closeModals} className="flex-1 px-4 py-2 border rounded-lg font-semibold"
                  style={{ background: "var(--bg)", borderColor: "var(--border)", color: "var(--text-primary)" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showArchiveModal && categoryToArchive && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="rounded-xl p-6 w-full max-w-md mx-4" style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(185,28,28,0.1)" }}>
                <AlertCircle size={20} style={{ color: "var(--breaking)" }} />
              </div>
              <div>
                <h3 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>Archive Category</h3>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>You can restore this category anytime.</p>
              </div>
            </div>
            <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
              Are you sure you want to archive <strong>&quot;{categoryToArchive.name}&quot;</strong>? This category will be hidden from the public site. All articles in this category will also be archived. They will be restored when you restore this category.
            </p>
            <div className="flex gap-3">
              <button onClick={handleArchive} disabled={archiving}
                className="flex-1 px-4 py-2 rounded-lg text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ background: "var(--breaking)" }}>
                {archiving && <Loader size={16} className="animate-spin" />}
                Archive Category
              </button>
              <button onClick={closeModals} className="flex-1 px-4 py-2 border rounded-lg font-semibold"
                style={{ background: "var(--bg)", borderColor: "var(--border)", color: "var(--text-primary)" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
