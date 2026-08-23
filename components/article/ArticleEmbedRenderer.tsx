"use client"

import React, { useEffect, useRef, useState, useCallback } from "react"
import ArticleEmbedVideo from "./ArticleEmbedVideo"
import ArticleEmbedMangoBite from "./ArticleEmbedMangoBite"

interface EmbedData {
  embedType: "video" | "mangobite"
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

const storyContentCache = new Map<string, string>()

function parseEmbedAttributes(el: HTMLElement): EmbedData | null {
  const embedType = el.getAttribute("data-embed-type")
  const contentId = el.getAttribute("data-content-id")
  if (!embedType || !contentId) return null

  return {
    embedType: embedType as "video" | "mangobite",
    contentId,
    slug: el.getAttribute("data-slug") || "",
    display: (el.getAttribute("data-display") || "card") as EmbedData["display"],
    title: el.getAttribute("data-title") || "",
    thumbnail: el.getAttribute("data-thumbnail") || "",
    videoUrl: el.getAttribute("data-video-url") || "",
    videoType: el.getAttribute("data-video-type") || "",
    videoProvider: el.getAttribute("data-video-provider") || "",
    duration: Number(el.getAttribute("data-duration") || "0"),
    category: el.getAttribute("data-category") || "",
    categoryColor: el.getAttribute("data-category-color") || "",
    author: el.getAttribute("data-author") || "",
    publishedAt: el.getAttribute("data-published") || "",
  }
}

interface ArticleEmbedRendererProps {
  html: string
}

export default function ArticleEmbedRenderer({ html }: ArticleEmbedRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [embeds, setEmbeds] = useState<Map<string, EmbedData>>(new Map())
  const [storyContents, setStoryContents] = useState<Map<string, string>>(new Map())

  const fetchStoryContent = useCallback(async (slug: string): Promise<string> => {
    if (storyContentCache.has(slug)) return storyContentCache.get(slug)!
    try {
      const res = await fetch(`/api/backend/mango-bites/${slug}`)
      if (!res.ok) return ""
      const json = await res.json()
      const content = json?.data?.short_story_content || ""
      storyContentCache.set(slug, content)
      return content
    } catch {
      return ""
    }
  }, [])

  useEffect(() => {
    if (!containerRef.current) return
    const container = containerRef.current
    const embedDivs = container.querySelectorAll<HTMLElement>("div[data-embed-type][data-content-id]")

    const newEmbeds = new Map<string, EmbedData>()
    embedDivs.forEach((div, index) => {
      const data = parseEmbedAttributes(div)
      if (data) {
        const key = `embed-${data.contentId}-${index}`
        newEmbeds.set(key, data)
        div.setAttribute("data-embed-key", key)
      }
    })
    setEmbeds(newEmbeds)

    const mangoBiteSlugs = new Set<string>()
    newEmbeds.forEach((data) => {
      if (data.embedType === "mangobite" && data.slug && !storyContentCache.has(data.slug)) {
        mangoBiteSlugs.add(data.slug)
      }
    })

    if (mangoBiteSlugs.size > 0) {
      Promise.all(
        Array.from(mangoBiteSlugs).map(async (slug) => {
          const content = await fetchStoryContent(slug)
          return { slug, content }
        })
      ).then((results) => {
        const newContents = new Map<string, string>()
        results.forEach(({ slug, content }) => {
          newContents.set(slug, content)
        })
        setStoryContents(newContents)
      })
    }
  }, [html, fetchStoryContent])

  if (embeds.size === 0) {
    return (
      <div
        ref={containerRef}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }

  return (
    <div ref={containerRef}>
      {(() => {
        const segments: React.ReactNode[] = []
        const parser = new DOMParser()
        const doc = parser.parseFromString(html, "text/html")
        const body = doc.body

        let lastIndex = 0
        const fullText = body.innerHTML

        const embedRegex = /<div[^>]*data-embed-type="([^"]*)"[^>]*data-content-id="([^"]*)"[^>]*>(?:<\/div>)?/g
        let match: RegExpExecArray | null

        while ((match = embedRegex.exec(fullText)) !== null) {
          const beforeContent = fullText.slice(lastIndex, match.index)
          if (beforeContent.trim()) {
            segments.push(
              <div key={`html-${lastIndex}`} dangerouslySetInnerHTML={{ __html: beforeContent }} />
            )
          }

          const embedType = match[1] as "video" | "mangobite"
          const contentId = match[2]
          let embedData: EmbedData | undefined

          embeds.forEach((data, key) => {
            if (data.contentId === contentId && data.embedType === embedType) {
              embedData = data
            }
          })

          if (embedData) {
            if (embedData.embedType === "video") {
              segments.push(
                <ArticleEmbedVideo key={`embed-${contentId}-${match.index}`} data={embedData as any} />
              )
            } else {
              const slug = embedData.slug
              const fetchedContent = storyContents.get(slug) || ""
              segments.push(
                <ArticleEmbedMangoBite
                  key={`embed-${contentId}-${match.index}`}
                  data={{ ...embedData, shortStoryContent: fetchedContent } as any}
                />
              )
            }
          } else {
            segments.push(
              <div
                key={`embed-fallback-${contentId}-${match.index}`}
                className="content-embed-fallback"
                style={{
                  padding: "12px 16px",
                  margin: "12px 0",
                  borderRadius: "10px",
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border)",
                  color: "var(--text-muted)",
                  fontSize: "13px",
                }}
              >
                Embedded content unavailable
              </div>
            )
          }

          lastIndex = match.index + match[0].length
        }

        const remaining = fullText.slice(lastIndex)
        if (remaining.trim()) {
          segments.push(
            <div key={`html-end`} dangerouslySetInnerHTML={{ __html: remaining }} />
          )
        }

        return segments
      })()}
    </div>
  )
}
