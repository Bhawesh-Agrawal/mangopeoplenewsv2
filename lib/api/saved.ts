"use client"

import type { Article, VideoArticle } from "@/lib/types"

const LOCAL_SAVED_KEY = "mpn_saved_articles"

export async function toggleSaveArticle(
  article: Article,
  isLoggedIn: boolean,
): Promise<{ saved: boolean }> {
  if (isLoggedIn) {
    try {
      const statusRes = await fetch(`/api/backend/users/me/saved/${article.id}/status`)
      const statusJson = await statusRes.json()
      const isSaved = statusJson?.data?.saved ?? false

      if (isSaved) {
        await fetch(`/api/backend/users/me/saved/${article.id}`, { method: "DELETE" })
        return { saved: false }
      } else {
        await fetch("/api/backend/users/me/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ article_id: article.id }),
        })
        return { saved: true }
      }
    } catch {
      return { saved: false }
    }
  } else {
    try {
      const stored: Article[] = JSON.parse(localStorage.getItem(LOCAL_SAVED_KEY) ?? "[]")
      const exists = stored.some(a => a.id === article.id)
      if (exists) {
        const updated = stored.filter(a => a.id !== article.id)
        localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify(updated))
        return { saved: false }
      } else {
        const minimal: Partial<Article> = {
          id: article.id,
          slug: article.slug,
          title: article.title,
          cover_image: article.cover_image,
          excerpt: article.excerpt,
          category_name: article.category_name,
          category_color: article.category_color,
          category_slug: article.category_slug,
          author_name: article.author_name,
          published_at: article.published_at,
          reading_time: article.reading_time,
          view_count: article.view_count,
        }
        localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify([...stored, minimal]))
        return { saved: true }
      }
    } catch {
      return { saved: false }
    }
  }
}

export async function getInitialSaveStatus(
  articleId: string,
  isLoggedIn: boolean,
): Promise<boolean> {
  if (isLoggedIn) {
    try {
      const res = await fetch(`/api/backend/users/me/saved/${articleId}/status`)
      const json = await res.json()
      return json?.data?.saved ?? false
    } catch {
      return false
    }
  } else {
    try {
      const stored: Article[] = JSON.parse(localStorage.getItem(LOCAL_SAVED_KEY) ?? "[]")
      return stored.some(a => a.id === articleId)
    } catch {
      return false
    }
  }
}

export async function toggleSaveVideoArticle(
  video: VideoArticle,
  isLoggedIn: boolean,
): Promise<{ saved: boolean }> {
  if (isLoggedIn) {
    try {
      const statusRes = await fetch(`/api/backend/users/me/saved/${video.id}/status`)
      const statusJson = await statusRes.json()
      const isSaved = statusJson?.data?.saved ?? false

      if (isSaved) {
        await fetch(`/api/backend/users/me/saved/${video.id}`, { method: "DELETE" })
        return { saved: false }
      } else {
        await fetch("/api/backend/users/me/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ video_article_id: video.id }),
        })
        return { saved: true }
      }
    } catch {
      return { saved: false }
    }
  } else {
    try {
      const stored: Article[] = JSON.parse(localStorage.getItem(LOCAL_SAVED_KEY) ?? "[]")
      const exists = stored.some(a => a.id === video.id)
      if (exists) {
        const updated = stored.filter(a => a.id !== video.id)
        localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify(updated))
        return { saved: false }
      } else {
        const minimal: Partial<Article> = {
          id: video.id,
          slug: video.slug,
          title: video.title,
          cover_image: video.cover_image,
          excerpt: video.excerpt,
          category_name: video.category_name,
          category_color: video.category_color,
          category_slug: video.category_slug,
          author_name: video.author_name,
          published_at: video.published_at,
          reading_time: video.reading_time,
          view_count: video.view_count,
        }
        localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify([...stored, minimal]))
        return { saved: true }
      }
    } catch {
      return { saved: false }
    }
  }
}

export async function getInitialVideoSaveStatus(
  videoId: string,
  isLoggedIn: boolean,
): Promise<boolean> {
  if (isLoggedIn) {
    try {
      const res = await fetch(`/api/backend/users/me/saved/${videoId}/status`)
      const json = await res.json()
      return json?.data?.saved ?? false
    } catch {
      return false
    }
  } else {
    try {
      const stored: Article[] = JSON.parse(localStorage.getItem(LOCAL_SAVED_KEY) ?? "[]")
      return stored.some(a => a.id === videoId)
    } catch {
      return false
    }
  }
}
