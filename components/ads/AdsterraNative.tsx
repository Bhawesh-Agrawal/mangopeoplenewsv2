"use client"

import { useEffect, useRef } from "react"

const DEFAULT_NATIVE_ID = "container-3cc50c95045bb9fe8591ac3a2dea80a6"
const DEFAULT_NATIVE_SRC = "https://pl30153477.effectivecpmnetwork.com/3cc50c95045bb9fe8591ac3a2dea80a6/invoke.js"

interface AdsterraNativeProps {
  containerId?: string
  src?: string
  className?: string
  minHeight?: number
}

export default function AdsterraNative({
  containerId = DEFAULT_NATIVE_ID,
  src = DEFAULT_NATIVE_SRC,
  className,
  minHeight = 200,
}: AdsterraNativeProps) {
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true

    const timer = setTimeout(() => {
      const s = document.createElement("script")
      s.async = true
      s.dataset.cfasync = "false"
      s.src = src
      document.body.appendChild(s)
    }, 100)

    return () => clearTimeout(timer)
  }, [src])

  return (
    <div className={className ?? "flex justify-center my-6 lg:my-8"}>
      <div
        id={containerId}
        className="w-full"
        style={{ maxWidth: 400, minHeight }}
      />
    </div>
  )
}
