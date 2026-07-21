"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { cloudinaryUrl } from "@/lib/utils"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"

interface ShortStoryCardMobileProps {
  story: PublicShortStory
}

export default function ShortStoryCardMobile({ story }: ShortStoryCardMobileProps) {
  const router = useRouter()

  return (
    <div
      className="w-full flex flex-col overflow-hidden snap-start"
      style={{ height: "100dvh" }}
    >
      {/* Hero Image — top 40% */}
      <div className="relative w-full" style={{ height: "40%", background: "var(--bg-subtle)" }}>
        {story.hero_image_url ? (
          <Image
            src={cloudinaryUrl(story.hero_image_url, 720, 405)}
            alt={story.title}
            fill
            sizes="100vw"
            className="object-contain"
            unoptimized
            priority
          />
        ) : (
          <div className="absolute inset-0" style={{ background: "var(--bg-muted)" }} />
        )}

        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="absolute top-4 left-4 z-10 w-10 h-10 flex items-center justify-center rounded-full transition-opacity active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{
            background: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
          aria-label="Go back"
        >
          <ArrowLeft size={20} color="#fff" />
        </button>
      </div>

      {/* Content — remaining 60% */}
      <div
        className="flex-1 flex flex-col px-5 pt-4 pb-24"
        style={{ background: "var(--bg-surface)" }}
      >
        <h2
          className="text-xl font-bold leading-tight"
          style={{ color: "var(--text-primary)" }}
        >
          {story.title}
        </h2>

        {story.author && (
          <p className="text-xs mt-1.5" style={{ color: "var(--text-muted)" }}>
            {story.author}
          </p>
        )}

        {story.short_story_content && (
          <div className="mt-4 flex-1 overflow-y-auto">
            {story.short_story_content
              .split(/\s*[•\u2022\u25CF\u25AA]\s*/)
              .map((s) => s.trim())
              .filter(Boolean)
              .map((line, i, arr) => (
                <p
                  key={i}
                  className={`text-[15px] leading-relaxed flex gap-1.5 ${i < arr.length - 1 ? "mb-3" : ""}`}
                  style={{
                    color: "var(--text-secondary)",
                    wordBreak: "break-word",
                    overflowWrap: "break-word",
                  }}
                >
                  <span className="flex-shrink-0" style={{ color: "var(--accent)" }}>•</span>
                  <span>{line}</span>
                </p>
              ))}
          </div>
        )}
      </div>
    </div>
  )
}
