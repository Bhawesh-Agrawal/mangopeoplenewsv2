"use client"

import { useState, useEffect, useRef, useCallback } from "react"

interface ReadingState {
  readingTime: number
  scrollPercent: number
  hasReached50: boolean
  hasReached90: boolean
  isComplete: boolean
}

interface UseReadingTrackerOptions {
  articleId: string
  on50Percent?: () => void
  on90Percent?: () => void
  onComplete?: () => void
}

export function useReadingTracker({
  articleId,
  on50Percent,
  on90Percent,
  onComplete,
}: UseReadingTrackerOptions): ReadingState {
  const [state, setState] = useState<ReadingState>({
    readingTime: 0,
    scrollPercent: 0,
    hasReached50: false,
    hasReached90: false,
    isComplete: false,
  })

  const readingTimeRef = useRef(0)
  const scrollPercentRef = useRef(0)
  const hasReached50Ref = useRef(false)
  const hasReached90Ref = useRef(false)
  const isCompleteRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastScrollUpdate = useRef(0)

  const on50PercentRef = useRef(on50Percent)
  const on90PercentRef = useRef(on90Percent)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    on50PercentRef.current = on50Percent
    on90PercentRef.current = on90Percent
    onCompleteRef.current = onComplete
  }, [on50Percent, on90Percent, onComplete])

  // Reading time timer (1s interval, pauses when tab hidden)
  useEffect(() => {
    if (!articleId) return

    const tick = () => {
      if (!document.hidden) {
        readingTimeRef.current += 1
        checkCompletion()
      }
    }

    timerRef.current = setInterval(tick, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [articleId])

  const checkCompletion = useCallback(() => {
    const time = readingTimeRef.current
    const scroll = scrollPercentRef.current
    const reached50 = hasReached50Ref.current
    const reached90 = hasReached90Ref.current
    const complete = isCompleteRef.current

    // Check 50% threshold
    if (!reached50 && scroll >= 50) {
      hasReached50Ref.current = true
      on50PercentRef.current?.()
    }

    // Check 90% threshold
    if (!reached90 && scroll >= 90) {
      hasReached90Ref.current = true
      on90PercentRef.current?.()
    }

    // Check completion: 90% scroll OR 30 seconds reading
    if (!complete && (scroll >= 90 || time >= 30)) {
      isCompleteRef.current = true
      onCompleteRef.current?.()
    }

    setState({
      readingTime: time,
      scrollPercent: scroll,
      hasReached50: hasReached50Ref.current,
      hasReached90: hasReached90Ref.current,
      isComplete: isCompleteRef.current,
    })
  }, [])

  // Scroll tracking (throttled to 100ms)
  useEffect(() => {
    if (!articleId) return

    const updateScroll = () => {
      const now = Date.now()
      if (now - lastScrollUpdate.current < 100) return
      lastScrollUpdate.current = now

      const el = document.documentElement
      const top = el.scrollTop || document.body.scrollTop
      const h = el.scrollHeight - el.clientHeight
      scrollPercentRef.current = h > 0 ? Math.round((top / h) * 100) : 0
      checkCompletion()
    }

    window.addEventListener("scroll", updateScroll, { passive: true })
    return () => window.removeEventListener("scroll", updateScroll)
  }, [articleId, checkCompletion])

  // Initial scroll check (for articles that fit in viewport)
  useEffect(() => {
    if (!articleId) return
    const timer = setTimeout(() => {
      const el = document.documentElement
      const h = el.scrollHeight - el.clientHeight
      if (h <= 0) {
        // Article fits in viewport — mark as complete
        scrollPercentRef.current = 100
        checkCompletion()
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [articleId, checkCompletion])

  return state
}
