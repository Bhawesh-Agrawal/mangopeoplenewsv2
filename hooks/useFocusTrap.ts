"use client"

import { useEffect, useRef, type RefObject } from "react"

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useFocusTrap<T extends HTMLElement>(
  active: boolean,
  containerRef: RefObject<T | null>,
  returnFocusRef?: RefObject<HTMLElement | null>,
) {
  const previousFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!active || !containerRef.current) return

    previousFocus.current = document.activeElement as HTMLElement

    const container = containerRef.current
    const focusableEls = () => Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE))

    // Initial focus: first focusable element, or the container itself
    requestAnimationFrame(() => {
      const els = focusableEls()
      if (els.length > 0) {
        els[0].focus()
      } else {
        container.focus()
      }
    })

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return

      const els = focusableEls()
      if (els.length === 0) return

      const first = els[0]
      const last = els[els.length - 1]

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault()
          last.focus()
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    container.addEventListener("keydown", handleKeyDown)
    return () => {
      container.removeEventListener("keydown", handleKeyDown)
      // Return focus to the element that triggered the trap
      const returnTarget = returnFocusRef?.current ?? previousFocus.current
      if (returnTarget && typeof returnTarget.focus === "function") {
        returnTarget.focus()
      }
    }
  }, [active, containerRef, returnFocusRef])
}
