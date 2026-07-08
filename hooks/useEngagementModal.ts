"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { usePathname } from "next/navigation"
import { useAuth } from "@/lib/auth/AuthContext"

const DISMISS_KEY = "mpn_modal_dismissed"
const SIGNED_UP_KEY = "mpn_modal_dismissed_signup"
const DISMISS_DAYS = 7

const EXCLUDED_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/magic-verify",
  "/admin",
  "/account",
  "/saved",
]

function isExcludedPath(pathname: string): boolean {
  return EXCLUDED_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  )
}

function wasDismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY)
    if (!raw) return false
    const dismissedAt = new Date(raw).getTime()
    const now = Date.now()
    const daysElapsed = (now - dismissedAt) / (1000 * 60 * 60 * 24)
    return daysElapsed < DISMISS_DAYS
  } catch {
    return false
  }
}

function hasSignedUp(): boolean {
  try {
    return localStorage.getItem(SIGNED_UP_KEY) === "1"
  } catch {
    return false
  }
}

export function markDismissed() {
  try {
    localStorage.setItem(DISMISS_KEY, new Date().toISOString())
  } catch {
    // localStorage unavailable
  }
}

export function markDismissedSignup() {
  try {
    localStorage.setItem(SIGNED_UP_KEY, "1")
  } catch {
    // localStorage unavailable
  }
}

interface UseEngagementModalReturn {
  isOpen: boolean
  isClosing: boolean
  showModal: () => void
  closeModal: () => void
  handleAnimationEnd: () => void
}

export function useEngagementModal(): UseEngagementModalReturn {
  const { isLoggedIn, loading } = useAuth()
  const pathname = usePathname()

  const [isOpen, setIsOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)

  const timeElapsed = useRef(0)
  const scrollTriggered = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const scrollPauseRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isScrolling = useRef(false)
  const hasShown = useRef(false)
  const isMobile = useRef(false)

  useEffect(() => {
    isMobile.current = window.innerWidth <= 768
  }, [])

  const shouldShow = useCallback(() => {
    if (hasShown.current) return false
    if (isLoggedIn) return false
    if (isExcludedPath(pathname)) return false
    if (hasSignedUp()) return false
    if (wasDismissedRecently()) return false
    return true
  }, [isLoggedIn, pathname])

  const showModal = useCallback(() => {
    if (hasShown.current) return
    hasShown.current = true
    setIsOpen(true)
    setIsClosing(false)
    document.body.style.overflow = "hidden"
  }, [])

  const closeModal = useCallback(() => {
    setIsClosing(true)
  }, [])

  const handleAnimationEnd = useCallback(() => {
    if (isClosing) {
      setIsOpen(false)
      setIsClosing(false)
      document.body.style.overflow = ""
      markDismissed()
    }
  }, [isClosing])

  // Time-based trigger
  useEffect(() => {
    if (loading || !shouldShow()) return

    const timeThreshold = isMobile.current ? 65 : 50

    timerRef.current = setInterval(() => {
      timeElapsed.current += 1
      if (timeElapsed.current >= timeThreshold && !hasShown.current) {
        showModal()
        if (timerRef.current) clearInterval(timerRef.current)
      }
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [loading, shouldShow, showModal])

  // Scroll-based trigger
  useEffect(() => {
    if (loading || !shouldShow() || hasShown.current) return

    const scrollThreshold = isMobile.current ? 0.6 : 0.65

    const handleScroll = () => {
      if (hasShown.current) return

      isScrolling.current = true
      if (scrollPauseRef.current) clearTimeout(scrollPauseRef.current)

      scrollPauseRef.current = setTimeout(() => {
        isScrolling.current = false
        const scrollPercent =
          window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)
        if (scrollPercent >= scrollThreshold && !hasShown.current && !scrollTriggered.current) {
          scrollTriggered.current = true
          showModal()
        }
      }, 1000)
    }

    let ticking = false
    const throttledScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll()
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener("scroll", throttledScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", throttledScroll)
      if (scrollPauseRef.current) clearTimeout(scrollPauseRef.current)
    }
  }, [loading, shouldShow, showModal])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = ""
      if (timerRef.current) clearInterval(timerRef.current)
      if (scrollPauseRef.current) clearTimeout(scrollPauseRef.current)
    }
  }, [])

  return {
    isOpen,
    isClosing,
    showModal,
    closeModal,
    handleAnimationEnd,
  }
}
