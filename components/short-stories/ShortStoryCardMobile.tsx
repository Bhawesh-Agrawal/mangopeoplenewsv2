"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { cloudinaryUrl } from "@/lib/utils"
import { useStoryLayout } from "@/lib/useStoryLayout"
import { isHtmlContent, parseStoryBullets } from "@/lib/storyContent"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"
import ShareBar from "@/components/article/ShareBar"

interface ShortStoryCardMobileProps {
  story: PublicShortStory
  hideExternalLink?: boolean
}

export default function ShortStoryCardMobile({ story, hideExternalLink }: ShortStoryCardMobileProps) {
  const router = useRouter()
  const isHtml = story.short_story_content ? isHtmlContent(story.short_story_content) : false
  const hasListTags = isHtml && story.short_story_content ? /<\s*(ul|ol)\b/i.test(story.short_story_content) : false
  const { layout, containerRef, measureRef, contentRef } = useStoryLayout(story.short_story_content)

  const bullets = parseStoryBullets(story.short_story_content)

  const visibleBullets = bullets.slice(0, layout.visibleBullets)

  const storyHref = story.slug ? `/mango-bite/${story.slug}` : "/mango-bites"

  return (
    <div
      className="w-full flex flex-col overflow-hidden snap-start relative"
      style={{ height: "var(--vh)", scrollSnapStop: "always" }}
    >
      {/* Hero Image — dynamic height based on text length */}
      <div
        className="relative w-full overflow-hidden shrink-0"
        style={{ height: `${layout.imageHeightPercent}%`, background: "var(--bg-subtle)" }}
      >
        {story.hero_image_url ? (
          <Image
            src={cloudinaryUrl(story.hero_image_url, 720, 405)}
            alt={story.title}
            fill
            sizes="100vw"
            className="object-cover"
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

        {/* Open in new page button */}
        {!hideExternalLink && (
          <Link
            href={storyHref}
            className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full transition-opacity active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            style={{
              background: "rgba(0,0,0,0.45)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            aria-label="Open story in new page"
          >
            <ExternalLink size={18} color="#fff" />
          </Link>
        )}
      </div>

      {/* Content — remaining space */}
      <div
        ref={containerRef}
        className="flex-1 flex flex-col px-5 pt-4 pb-20 min-h-0 overflow-hidden"
        style={{ background: "var(--bg-surface)" }}
      >
        <Link href={storyHref} className="group">
          <h2
            className="text-sm font-bold leading-tight transition-opacity group-hover:opacity-80"
            style={{ color: "var(--text-primary)" }}
          >
            {story.title}
          </h2>
        </Link>

        <ShareBar
          articleTitle={story.title}
          url={typeof window !== "undefined" ? `${window.location.origin}${storyHref}` : undefined}
        />

        {hasListTags && story.short_story_content ? (
          <div
            ref={contentRef}
            className="mt-4 flex-1 overflow-hidden story-content-mobile"
            style={{
              fontSize: `${layout.fontSize}px`,
              color: "var(--text-secondary)",
              wordBreak: "break-word",
              overflowWrap: "break-word",
            }}
            dangerouslySetInnerHTML={{ __html: story.short_story_content }}
          />
        ) : visibleBullets.length > 0 ? (
          <div ref={contentRef} className="mt-4 flex-1 overflow-hidden">
            {visibleBullets.map((line, i, arr) => (
              <p
                key={i}
                className="leading-relaxed flex gap-1.5"
                style={{
                  fontSize: `${layout.fontSize}px`,
                  color: "var(--text-secondary)",
                  wordBreak: "break-word",
                  overflowWrap: "break-word",
                  marginBottom: i < arr.length - 1 ? "12px" : 0,
                }}
              >
                <span className="flex-shrink-0" style={{ color: "var(--accent)" }}>•</span>
                <span>{line}</span>
              </p>
            ))}
          </div>
        ) : null}
      </div>

      {/* Hidden measurement div for text height calculation */}
      <div
        ref={measureRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          visibility: "hidden",
          pointerEvents: "none",
          height: "auto",
          overflow: "visible",
          wordBreak: "break-word",
          overflowWrap: "break-word",
          fontFamily: "var(--font-body), 'DM Sans', system-ui, sans-serif",
          fontWeight: 400,
        }}
      />
    </div>
  )
}
