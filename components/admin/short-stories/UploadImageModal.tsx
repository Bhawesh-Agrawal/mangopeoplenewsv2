"use client"

import { useState, useRef, useCallback } from "react"
import { Upload, X, Loader2, AlertTriangle } from "lucide-react"

interface UploadImageModalProps {
  onUpload: (url: string) => void
  onClose: () => void
}

export default function UploadImageModal({ onUpload, onClose }: UploadImageModalProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = useCallback(async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB.")
      return
    }
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.")
      return
    }
    setUploading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append("cover_image", file)
      const res = await fetch("/api/backend/uploads/cover", { method: "POST", body: fd })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.message ?? "Upload failed.")
      const url: string = json?.data?.url ?? ""
      if (!url) throw new Error("Upload succeeded but no URL was returned.")
      onUpload(url)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed.")
    } finally {
      setUploading(false)
    }
  }, [onUpload])

  const handleFile = useCallback((files: FileList | null) => {
    if (files && files.length > 0) upload(files[0])
  }, [upload])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files)
  }, [handleFile])

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            Upload Image
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <X size={18} style={{ color: "var(--text-muted)" }} />
          </button>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center justify-center py-10 rounded-xl cursor-pointer transition-colors"
          style={{
            border: `2px dashed ${dragOver ? "var(--accent)" : "var(--border)"}`,
            background: dragOver ? "var(--accent-light)" : "var(--bg-subtle)",
          }}
        >
          {uploading ? (
            <Loader2 size={32} className="animate-spin" style={{ color: "var(--accent)" }} />
          ) : (
            <>
              <Upload size={32} style={{ color: "var(--text-muted)" }} />
              <p className="text-sm font-medium mt-3" style={{ color: "var(--text-primary)" }}>
                Drag & drop or click to upload
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                JPEG, PNG, WebP — max 5 MB
              </p>
            </>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleFile(e.target.files)}
        />

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 mt-3 p-3 rounded-lg" style={{ background: "var(--bg-subtle)" }}>
            <AlertTriangle size={14} style={{ color: "var(--breaking)" }} />
            <p className="text-xs" style={{ color: "var(--breaking)" }}>{error}</p>
          </div>
        )}
      </div>
    </div>
  )
}
