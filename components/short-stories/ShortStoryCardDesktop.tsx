"use client"

import Image from "next/image"
import Link from "next/link"
import { Clock } from "lucide-react"
import { cloudinaryUrl, timeAgo } from "@/lib/utils"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"

function isHtmlContent(content: string): boolean {
  return /<[a-z][\s\S]*>/i.test(content)
}


interface ShortStoryCardDesktopProps {
  story: PublicShortStory
}

export default function ShortStoryCardDesktop({ story }: ShortStoryCardDesktopProps) {
  const href = story.slug ? `/mango-bite/${story.slug}` : "/mango-bites"

  return (
    <Link
      href={href}
      className="flex gap-4 py-4 group transition-opacity hover:opacity-80"
      style={{ borderBottom: "1px solid var(--border-muted)" }}
    >
      {/* Image — left side */}
      <div
        className="relative flex-shrink-0 rounded-xl overflow-hidden"
        style={{ width: "200px", aspectRatio: "16/9", background: "var(--bg-subtle)" }}
      >
        {story.hero_image_url ? (
          <Image
            src={cloudinaryUrl(story.hero_image_url, 280, 158)}
            alt={story.title}
            fill
            sizes="140px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0" style={{ background: "var(--bg-muted)" }} />
        )}
      </div>

      {/* Text — right side */}
      <div className="flex-1 min-w-0 flex flex-col">
        <h3
          className="text-lg font-bold leading-snug line-clamp-2"
          style={{ color: "var(--text-primary)" }}
        >
          {story.title}
        </h3>

        {story.short_story_content && (
          <div className="mt-1.5 line-clamp-3">
            {isHtmlContent(story.short_story_content) ? (
              <div
                className="text-sm leading-relaxed story-content-desktop"
                style={{
                  color: "var(--text-secondary)",
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                }}
                dangerouslySetInnerHTML={{ __html: story.short_story_content }}
              />
            ) : (
              story.short_story_content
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
                ))
            )}
          </div>
        )}

        <div className="mt-auto pt-2 flex items-center gap-3 text-[11px]" style={{ color: "var(--text-faint)" }}>
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {timeAgo(story.created_at)}
          </span>
        </div>
      </div>
    </Link>
  )
}
