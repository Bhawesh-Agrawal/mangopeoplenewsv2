"use client"

import { useEffect, useRef } from "react"

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: object) => void
          renderButton: (el: HTMLElement, config: object) => void
          disableAutoSelect: () => void
          cancel: () => void
        }
      }
    }
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string

let gsiReady = false
let gsiLoading = false
let gsiInitDone = false
const queue: (() => void)[] = []

function loadGSI(cb: () => void) {
  if (gsiReady) { cb(); return }
  queue.push(cb)
  if (gsiLoading) return
  gsiLoading = true

  const script = document.createElement("script")
  script.src = "https://accounts.google.com/gsi/client"
  script.async = true
  script.defer = true
  script.onload = () => {
    gsiReady = true
    queue.forEach(fn => fn())
    queue.length = 0
  }
  document.head.appendChild(script)
}

export function useGoogleButton(
  containerRef: React.RefObject<HTMLDivElement | null>,
  onSuccess: (idToken: string) => Promise<void>,
  onError: (msg: string) => void,
) {
  const renderedNode = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!CLIENT_ID) {
      console.warn("[Google Auth] NEXT_PUBLIC_GOOGLE_CLIENT_ID not set")
      return
    }

    const tryRender = () => {
      if (!window.google) return
      if (!containerRef.current) return
      if (renderedNode.current === containerRef.current) return

      const width = containerRef.current.offsetWidth
      if (width === 0) return

      if (!gsiInitDone) {
        gsiInitDone = true
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (res: { credential?: string }) => {
            if (res.credential) {
              onSuccess(res.credential).catch(() =>
                onError("Google sign-in failed. Please try again.")
              )
            } else {
              onError("Google sign-in failed. Please try again.")
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
          use_fedcm_for_prompt: false,
        })
      }

      renderedNode.current = containerRef.current

      window.google.accounts.id.renderButton(containerRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: width,
        logo_alignment: "left",
      })
    }

    let observer: ResizeObserver | null = null

    const el = containerRef.current
    if (el) {
      observer = new ResizeObserver(() => {
        if (renderedNode.current !== el && el.offsetWidth > 0) {
          tryRender()
        }
      })
      observer.observe(el)
    }

    loadGSI(tryRender)

    return () => {
      observer?.disconnect()
    }
  }, [])
}
