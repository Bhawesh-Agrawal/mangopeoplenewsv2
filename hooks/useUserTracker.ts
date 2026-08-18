"use client"

import { useState, useEffect } from "react"

const VISITED_KEY = "mpn_visited"
const VISIT_COUNT_KEY = "mpn_visit_count"
const LAST_VISIT_KEY = "mpn_last_visit"
const ARTICLES_READ_KEY = "mpn_articles_read"
const FEEDBACK_SUBMITTED_KEY = "mpn_feedback_submitted"
const FEEDBACK_SHOWN_KEY = "mpn_feedback_last_shown"
const COMMENT_NUDGE_SHOWN_KEY = "mpn_comment_nudge_shown"

interface UserVisitInfo {
  isNewUser: boolean
  isReturningUser: boolean
  visitCount: number
  timeSinceLastVisitHours: number | null
  articlesRead: string[]
  hasSubmittedFeedback: boolean
  lastFeedbackShown: number | null
  commentNudgeShownThisSession: boolean
  markCommentNudgeShown: () => void
  markFeedbackSubmitted: () => void
  markFeedbackShown: () => void
}

function getStorageItem(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function setStorageItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {}
}

function getStorageNumber(key: string): number {
  const val = getStorageItem(key)
  return val ? parseInt(val, 10) || 0 : 0
}

export function useUserTracker(articleId: string): UserVisitInfo {
  const [state, setState] = useState<UserVisitInfo>({
    isNewUser: true,
    isReturningUser: false,
    visitCount: 0,
    timeSinceLastVisitHours: null,
    articlesRead: [],
    hasSubmittedFeedback: false,
    lastFeedbackShown: null,
    commentNudgeShownThisSession: false,
    markCommentNudgeShown: () => {},
    markFeedbackSubmitted: () => {},
    markFeedbackShown: () => {},
  })

  useEffect(() => {
    if (!articleId) return

    const hasVisited = getStorageItem(VISITED_KEY) === "true"
    const visitCount = getStorageNumber(VISIT_COUNT_KEY) + 1
    const lastVisitStr = getStorageItem(LAST_VISIT_KEY)
    const lastVisit = lastVisitStr ? new Date(lastVisitStr).getTime() : null
    const timeSinceLastVisitHours = lastVisit
      ? Math.round((Date.now() - lastVisit) / (1000 * 60 * 60))
      : null

    const isNewUser = !hasVisited
    const isReturningUser = hasVisited && timeSinceLastVisitHours !== null && timeSinceLastVisitHours > 24

    // Update localStorage
    setStorageItem(VISITED_KEY, "true")
    setStorageItem(VISIT_COUNT_KEY, String(visitCount))
    setStorageItem(LAST_VISIT_KEY, new Date().toISOString())

    // Track articles read
    let articlesRead: string[] = []
    try {
      const stored = getStorageItem(ARTICLES_READ_KEY)
      articlesRead = stored ? JSON.parse(stored) : []
    } catch {
      articlesRead = []
    }
    if (!articlesRead.includes(articleId)) {
      articlesRead.push(articleId)
      setStorageItem(ARTICLES_READ_KEY, JSON.stringify(articlesRead.slice(-50))) // Keep last 50
    }

    // Check feedback status
    const hasSubmittedFeedback = getStorageItem(FEEDBACK_SUBMITTED_KEY) === "true"
    const lastFeedbackShownStr = getStorageItem(FEEDBACK_SHOWN_KEY)
    const lastFeedbackShown = lastFeedbackShownStr ? parseInt(lastFeedbackShownStr, 10) : null

    // Check comment nudge (session-only via sessionStorage)
    let commentNudgeShownThisSession = false
    try {
      commentNudgeShownThisSession = sessionStorage.getItem(COMMENT_NUDGE_SHOWN_KEY) === "true"
    } catch {}

    setState(prev => ({
      isNewUser,
      isReturningUser,
      visitCount,
      timeSinceLastVisitHours,
      articlesRead,
      hasSubmittedFeedback,
      lastFeedbackShown,
      commentNudgeShownThisSession,
      markCommentNudgeShown: prev.markCommentNudgeShown,
      markFeedbackSubmitted: prev.markFeedbackSubmitted,
      markFeedbackShown: prev.markFeedbackShown,
    }))
  }, [articleId])

  // Mark comment nudge as shown
  const markCommentNudgeShown = () => {
    try {
      sessionStorage.setItem(COMMENT_NUDGE_SHOWN_KEY, "true")
    } catch {}
    setState(prev => ({ ...prev, commentNudgeShownThisSession: true }))
  }

  // Mark feedback as submitted
  const markFeedbackSubmitted = () => {
    setStorageItem(FEEDBACK_SUBMITTED_KEY, "true")
    setState(prev => ({ ...prev, hasSubmittedFeedback: true }))
  }

  // Mark feedback as shown
  const markFeedbackShown = () => {
    const now = Date.now()
    setStorageItem(FEEDBACK_SHOWN_KEY, String(now))
    setState(prev => ({ ...prev, lastFeedbackShown: now }))
  }

  return {
    ...state,
    markCommentNudgeShown,
    markFeedbackSubmitted,
    markFeedbackShown,
  }
}
