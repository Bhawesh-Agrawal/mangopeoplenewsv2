"use client"

import { useEffect, useRef } from "react"
import type { AdSlotInfo } from "@/lib/ads/article-ads"

const NATIVE_SRC = "https://pl30153477.effectivecpmnetwork.com/3cc50c95045bb9fe8591ac3a2dea80a6/invoke.js"
const BANNER_INVOKE_SRC = "https://www.highperformanceformat.com/"

let nativeScriptLoaded = false

interface ArticleAdInjectorProps {
  slots: AdSlotInfo[]
}

function loadBannerAd(adKey: string, width: number, height: number): Promise<void> {
  return new Promise((resolve) => {
    // @ts-expect-error — atOptions is an external global
    window.atOptions = {
      key: adKey,
      format: "iframe",
      height,
      width,
      params: {},
    }

    const s = document.createElement("script")
    s.src = `${BANNER_INVOKE_SRC}${adKey}/invoke.js`
    s.onload = () => resolve()
    s.onerror = () => resolve()
    document.body.appendChild(s)
  })
}

function loadNativeAd(): Promise<void> {
  return new Promise((resolve) => {
    if (nativeScriptLoaded) {
      resolve()
      return
    }
    nativeScriptLoaded = true

    const s = document.createElement("script")
    s.async = true
    s.dataset.cfasync = "false"
    s.src = NATIVE_SRC
    s.onload = () => resolve()
    s.onerror = () => resolve()
    document.body.appendChild(s)
  })
}

export default function ArticleAdInjector({ slots }: ArticleAdInjectorProps) {
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true

    async function injectAds() {
      const bannerSlots = slots.filter((s) => s.type === "banner" && s.adKey)
      const nativeSlots = slots.filter((s) => s.type === "native")

      for (const slot of bannerSlots) {
        await loadBannerAd(
          slot.adKey!,
          slot.width ?? 300,
          slot.height ?? 250,
        )
      }

      if (nativeSlots.length > 0) {
        await loadNativeAd()
      }
    }

    injectAds()

    return () => {}
  }, [slots])

  return null
}
