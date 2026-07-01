"use client"

import { useEffect, useRef } from "react"

interface AdsterraBannerProps {
  adKey: string
  width: number
  height: number
  className?: string
  minHeight?: number
}

export default function AdsterraBanner({ adKey, width, height, className, minHeight }: AdsterraBannerProps) {
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true

    // @ts-expect-error — atOptions is an external global
    window.atOptions = {
      key: adKey,
      format: "iframe",
      height,
      width,
      params: {},
    }

    const timer = setTimeout(() => {
      const s = document.createElement("script")
      s.src = `https://www.highperformanceformat.com/${adKey}/invoke.js`
      document.body.appendChild(s)
    }, 100)

    return () => clearTimeout(timer)
  }, [adKey, width, height])

  return (
    <div className={className ?? "flex justify-center my-6 lg:my-8"}>
      <div
        className="rounded-xl overflow-hidden"
        style={{ width, minHeight: minHeight ?? height, background: "var(--bg-subtle)" }}
      />
    </div>
  )
}
