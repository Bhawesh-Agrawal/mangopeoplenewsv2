"use client"

import { useEffect, useRef } from "react"
import type { AdSlotInfo } from "@/lib/ads/article-ads"

const NATIVE_SRC = "https://pl30153477.effectivecpmnetwork.com/3cc50c95045bb9fe8591ac3a2dea80a6/invoke.js"
const BANNER_INVOKE_SRC = "https://www.highperformanceformat.com/"

interface ArticleAdInjectorProps {
  slots: AdSlotInfo[]
}

export default function ArticleAdInjector({ slots }: ArticleAdInjectorProps) {
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true

    const timers: ReturnType<typeof setTimeout>[] = []

    for (const slot of slots) {
      const timer = setTimeout(() => {
        if (slot.type === "native") {
          const containerId = slot.containerId ?? "container-3cc50c95045bb9fe8591ac3a2dea80a6"
          const s = document.createElement("script")
          s.async = true
          s.dataset.cfasync = "false"
          s.src = NATIVE_SRC
          const targetEl = document.getElementById(slot.id)
          if (targetEl) {
            targetEl.appendChild(s)
          } else {
            document.body.appendChild(s)
          }
        } else if (slot.type === "banner" && slot.adKey) {
          // @ts-expect-error — atOptions is an external global
          window.atOptions = {
            key: slot.adKey,
            format: "iframe",
            height: slot.height ?? 250,
            width: slot.width ?? 300,
            params: {},
          }

          const s = document.createElement("script")
          s.src = `${BANNER_INVOKE_SRC}${slot.adKey}/invoke.js`
          const targetEl = document.getElementById(slot.id)
          if (targetEl) {
            targetEl.appendChild(s)
          } else {
            document.body.appendChild(s)
          }
        }
      }, 100)

      timers.push(timer)
    }

    return () => {
      timers.forEach(clearTimeout)
    }
  }, [slots])

  return null
}
