"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { Film } from "lucide-react"
import { cloudinaryUrl, timeAgo } from "@/lib/utils"
import { getPublicShortStory, type PublicShortStory } from "@/lib/api/shortStoriesPublic"
import MangoBiteCard from "@/components/short-stories/MangoBiteCard"

interface MangoBiteEmbedData {
  embedType: "mangobite"
  contentId: string
  slug: string
  display: "inline" | "card" | "large"
  title: string
  thumbnail: string
  videoUrl: string
  videoType: string
  videoProvider: string
  duration: number
  category: string
  categoryColor: string
  author: string
  publishedAt: string
  shortStoryContent?: string
}

interface ArticleEmbedMangoBiteProps {
  data: MangoBiteEmbedData
}

export default function ArticleEmbedMangoBite({ data }: ArticleEmbedMangoBiteProps) {
  const storyLink = `/mango-bite/${data.slug}`
  const thumbnail = data.thumbnail

  const syntheticStory = React.useMemo(() => {
    if (data.display === "card" && data.slug && data.shortStoryContent) {
      return {
        id: data.contentId,
        slug: data.slug,
        title: data.title,
        hero_image_url: data.thumbnail,
        short_story_content: data.shortStoryContent,
        created_at: data.publishedAt || new Date().toISOString(),
      } as PublicShortStory
    }
    return null
  }, [data])

  const [fetchedStory, setFetchedStory] = useState<PublicShortStory | null>(null)

  useEffect(() => {
    if (data.display === "card" && data.slug && !syntheticStory) {
      getPublicShortStory(data.slug).then(setFetchedStory)
    }
  }, [data.display, data.slug, syntheticStory])

  const story = syntheticStory || fetchedStory

  if (data.display === "inline") {
    return (
      <Link
        href={storyLink}
        className="content-embed-inline"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          margin: "12px 0",
          textDecoration: "none",
        }}
      >
        <div
          style={{
            width: "100px",
            height: "60px",
            overflow: "hidden",
            flexShrink: 0,
            background: "var(--bg-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {thumbnail ? (
            <img
              src={cloudinaryUrl(thumbnail, 200, 120)}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <Film size={20} style={{ color: "var(--text-faint)" }} />
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "9px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--accent)", marginBottom: "2px" }}>
            Mango Bite
          </div>
          <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {data.title}
          </div>
        </div>
      </Link>
    )
  }

  if (data.display === "card") {
    if (story) {
      return (
        <div style={{ maxWidth: "320px", margin: "16px auto" }}>
          <MangoBiteCard story={story} fullWidth />
        </div>
      )
    }
    return null
  }

  // Large — full-width featured card
  return (
    <Link
      href={storyLink}
      className="content-embed-large"
      style={{
        display: "block",
        margin: "20px 0",
        textDecoration: "none",
      }}
    >
      {thumbnail && (
        <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--bg-subtle)" }}>
          <img
            src={cloudinaryUrl(thumbnail, 800, 450)}
            alt={data.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}
      <div style={{ paddingTop: "10px" }}>
        <div style={{ fontSize: "9px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--accent)", marginBottom: "6px" }}>
          Mango Bite
        </div>
        <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.35 }}>
          {data.title}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px", fontSize: "13px", color: "var(--text-muted)" }}>
          {data.publishedAt && (
            <span>{timeAgo(data.publishedAt)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
