"use client"

import Image from "next/image"
import { Clock } from "lucide-react"
import { cloudinaryUrl, timeAgo } from "@/lib/utils"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"

interface ShortStoryCardDesktopProps {
  story: PublicShortStory
}

export default function ShortStoryCardDesktop({ story }: ShortStoryCardDesktopProps) {
  return (
    <div
      className="flex gap-4 py-4"
      style={{ borderBottom: "1px solid var(--border-muted)" }}
    >
      {/* Image — left side */}
      <div
        className="relative flex-shrink-0 rounded-xl overflow-hidden"
        style={{ width: "200px", aspectRatio: "16/9", background: "var(--bg-subtle)" }}
      >
        {story.hero_image_url ? (
          <>
            {/* Blurred background — fills entire 16:9 container */}
            <div
              className="absolute inset-0 bg-cover bg-center blur-xl scale-110"
              style={{ backgroundImage: `url(${cloudinaryUrl(story.hero_image_url, 280, 158)})` }}
            />
            {/* Sharp foreground — preserves original aspect ratio */}
            <Image
              src={cloudinaryUrl(story.hero_image_url, 280, 158)}
              alt={story.title}
              fill
              sizes="140px"
              className="object-contain relative z-10"
              unoptimized
            />
          </>
        ) : (
          <div className="absolute inset-0" style={{ background: "var(--bg-muted)" }} />
        )}
      </div>

      {/* Text — right side */}
      <div className="flex-1 min-w-0 flex flex-col">
        <h3
          className="text-base font-bold leading-snug line-clamp-2"
          style={{ color: "var(--text-primary)" }}
        >
          {story.title}
        </h3>

        {story.short_story_content && (
          <div className="mt-1.5 line-clamp-3">
            {story.short_story_content
              .split(/\s*[•\u2022\u25CF\u25AA]\s*/)
              .map((s) => s.trim())
              .filter(Boolean)
              .map((line, i) => (
                <p
                  key={i}
                  className="text-sm leading-relaxed flex gap-1.5"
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

        <div className="mt-auto pt-2 flex items-center gap-3 text-[11px]" style={{ color: "var(--text-faint)" }}>
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {timeAgo(story.created_at)}
          </span>
        </div>
      </div>
    </div>
  )
}
