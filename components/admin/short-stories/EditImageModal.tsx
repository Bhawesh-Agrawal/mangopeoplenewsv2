"use client"

import { useState } from "react"
import Image from "next/image"
import { X, Check, Upload } from "lucide-react"
import { cloudinaryUrl } from "@/lib/utils"
import type { ShortStory } from "@/types/shortStory"
import UploadImageModal from "./UploadImageModal"

interface EditImageModalProps {
  story: ShortStory
  onClose: () => void
  onSave: (storyId: string, heroImageUrl: string) => void
}

export default function EditImageModal({ story, onClose, onSave }: EditImageModalProps) {
  const allImages = [
    ...(story.hero_image_url ? [story.hero_image_url] : []),
    ...(story.additional_image_urls ?? []).filter((url) => url !== story.hero_image_url),
  ]

  const [selected, setSelected] = useState(story.hero_image_url ?? "")
  const [uploadOpen, setUploadOpen] = useState(false)
  const [images, setImages] = useState(allImages)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            Edit Image
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <X size={18} style={{ color: "var(--text-muted)" }} />
          </button>
        </div>

        {/* Image grid */}
        {images.length === 0 ? (
          <p className="text-sm py-8 text-center" style={{ color: "var(--text-faint)" }}>
            No images extracted from this article.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 mb-4">
            {images.map((url, i) => (
              <button
                key={url}
                onClick={() => setSelected(url)}
                className="relative aspect-[16/9] rounded-xl overflow-hidden transition-all"
                style={{
                  border: selected === url ? "2px solid var(--accent)" : "2px solid var(--border)",
                }}
              >
                <Image
                  src={cloudinaryUrl(url, 320, 180)}
                  alt={`Image ${i + 1}`}
                  fill
                  sizes="150px"
                  className="object-cover"
                  unoptimized
                />
                {selected === url && (
                  <div
                    className="absolute top-1.5 right-1.5 p-0.5 rounded-full"
                    style={{ background: "var(--accent)" }}
                  >
                    <Check size={12} color="#fff" />
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Upload new button */}
        <button
          onClick={() => setUploadOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2.5 mb-4 rounded-xl text-sm font-medium transition-colors"
          style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
        >
          <Upload size={15} />
          Upload new image
        </button>

        {/* Selected preview */}
        {selected && (
          <div className="mb-4 rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
            <Image
              src={cloudinaryUrl(selected, 640, 360)}
              alt="Preview"
              width={640}
              height={360}
              className="w-full h-full object-cover"
              unoptimized
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-colors"
            style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(story.id, selected)}
            disabled={!selected || selected === story.hero_image_url}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-40"
            style={{ background: "var(--accent)" }}
          >
            Save Image
          </button>
        </div>
      </div>

      {uploadOpen && (
        <UploadImageModal
          onUpload={(url) => {
            setImages((prev) => [url, ...prev])
            setSelected(url)
            setUploadOpen(false)
          }}
          onClose={() => setUploadOpen(false)}
        />
      )}
    </div>
  )
}
