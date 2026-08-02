"use client"

import { useEffect, useCallback, useRef } from "react"
import { X } from "lucide-react"
import ShortStoriesFeed from "./ShortStoriesFeed"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"

interface ShortStoriesOverlayProps {
  isOpen: boolean
  onClose: () => void
  initialStories: PublicShortStory[]
  initialHasMore: boolean
  startSlug?: string | null
}

export default function ShortStoriesOverlay({
  isOpen,
  onClose,
  initialStories,
  initialHasMore,
  startSlug,
}: ShortStoriesOverlayProps) {
  const pushedStateRef = useRef(false)

  const handleClose = useCallback(() => {
    if (pushedStateRef.current) {
      pushedStateRef.current = false
      history.back()
    } else {
      onClose()
    }
  }, [onClose])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose()
    },
    [handleClose]
  )

  const handlePopState = useCallback(() => {
    pushedStateRef.current = false
    onClose()
  }, [onClose])

  useEffect(() => {
    if (isOpen) {
      history.pushState({ mpnOverlay: true }, "")
      pushedStateRef.current = true
      document.addEventListener("keydown", handleKeyDown)
      window.addEventListener("popstate", handlePopState)
      document.body.style.overflow = "hidden"
      return () => {
        document.removeEventListener("keydown", handleKeyDown)
        window.removeEventListener("popstate", handlePopState)
        document.body.style.overflow = ""
      }
    }
  }, [isOpen, handleKeyDown, handlePopState])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 md:hidden"
      style={{ background: "var(--bg)" }}
    >
      {/* Close button */}
      <button
        onClick={handleClose}
        className="absolute top-4 right-4 z-50 w-10 h-10 flex items-center justify-center rounded-full transition-opacity active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        style={{
          background: "rgba(0,0,0,0.45)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
        aria-label="Close"
      >
        <X size={20} color="#fff" />
      </button>

      {/* Feed */}
      <ShortStoriesFeed
        initialStories={initialStories}
        initialHasMore={initialHasMore}
        startSlug={startSlug}
        hideExternalLink
      />
    </div>
  )
}
