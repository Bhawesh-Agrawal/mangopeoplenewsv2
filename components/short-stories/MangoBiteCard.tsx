"use client"

import Link from "next/link"
import { Film } from "lucide-react"
import { cloudinaryUrl, timeAgo } from "@/lib/utils"
import { parseStoryBullets, stripHtml } from "@/lib/storyContent"
import type { PublicShortStory } from "@/lib/api/shortStoriesPublic"

interface MangoBiteCardProps {
  story: PublicShortStory
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void
  fullWidth?: boolean
}

export default function MangoBiteCard({ story, onClick, fullWidth }: MangoBiteCardProps) {
  const href = story.slug ? `/mango-bite/${story.slug}` : "/mango-bites"
  const bullets = parseStoryBullets(story.short_story_content)
  const displayBullets = fullWidth ? bullets : bullets.slice(0, 2)
  const hasListTags = story.short_story_content && /<\s*(ul|ol)\b/i.test(story.short_story_content)

  return (
    <Link
      href={href}
      onClick={onClick}
      style={{
        display: "block",
        width: fullWidth ? "100%" : "240px",
        flexShrink: 0,
        scrollSnapAlign: fullWidth ? "none" : "start",
        borderRadius: "12px",
        overflow: "hidden",
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        textDecoration: "none",
        transition: "box-shadow 0.2s, transform 0.2s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)"
        e.currentTarget.style.transform = fullWidth ? "none" : "scale(0.98)"
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)"
        e.currentTarget.style.transform = "none"
      }}
    >
      <div style={{ position: "relative", height: fullWidth ? "auto" : "144px", aspectRatio: fullWidth ? "16/9" : undefined, overflow: "hidden", background: "var(--bg-subtle)" }}>
        {story.hero_image_url ? (
          <>
            <img
              src={cloudinaryUrl(story.hero_image_url, fullWidth ? 800 : 448, fullWidth ? 450 : 252)}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              loading="lazy"
            />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)" }} />
          </>
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-subtle)" }}>
            <Film size={32} style={{ color: "var(--text-faint)" }} />
          </div>
        )}
      </div>
      <div style={{ padding: fullWidth ? "20px" : "14px" }}>
        <p style={{
          fontSize: fullWidth ? "16px" : "14px",
          fontWeight: 700,
          lineHeight: 1.35,
          color: "var(--text-primary)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          display: fullWidth ? "block" : "-webkit-box",
          WebkitLineClamp: fullWidth ? undefined : 3,
          WebkitBoxOrient: "vertical",
          margin: 0,
        }}>
          {story.title}
        </p>
        {displayBullets.length > 0 ? (
          <div style={{ marginTop: "12px" }}>
            {displayBullets.map((line, i) => (
              <p key={i} style={{
                fontSize: fullWidth ? "14px" : "12px",
                lineHeight: fullWidth ? 1.6 : 1.45,
                color: "var(--text-secondary)",
                overflow: fullWidth ? "visible" : "hidden",
                whiteSpace: fullWidth ? "normal" : "nowrap",
                display: "flex",
                gap: "8px",
                margin: fullWidth ? "8px 0" : "4px 0",
              }}>
                <span style={{ flexShrink: 0, color: "var(--accent)", marginTop: fullWidth ? "2px" : "0" }}>•</span>
                <span style={{ overflow: fullWidth ? "visible" : "hidden", textOverflow: fullWidth ? "clip" : "ellipsis", display: "block" }}>{line}</span>
              </p>
            ))}
          </div>
        ) : story.short_story_content ? (
          <div
            className={fullWidth ? "prose-article" : undefined}
            style={{
              marginTop: "12px",
              fontSize: fullWidth ? "14px" : "12px",
              lineHeight: fullWidth ? 1.6 : 1.45,
              color: "var(--text-secondary)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              display: fullWidth ? "block" : "-webkit-box",
              WebkitLineClamp: fullWidth ? undefined : 3,
              WebkitBoxOrient: "vertical",
            }}
          >
            {fullWidth ? (
              <div dangerouslySetInnerHTML={{ __html: story.short_story_content }} />
            ) : (
              stripHtml(story.short_story_content)
            )}
          </div>
        ) : null}
        <div style={{ marginTop: fullWidth ? "16px" : "10px", fontSize: "11px", color: "var(--text-muted)", borderTop: fullWidth ? "1px solid var(--border)" : "none", paddingTop: fullWidth ? "12px" : "0" }}>
          {timeAgo(story.created_at)}
        </div>
      </div>
    </Link>
  )
}
