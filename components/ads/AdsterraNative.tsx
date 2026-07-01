"use client"

import { useEffect, useRef } from "react"

const NATIVE_ID = "container-3cc50c95045bb9fe8591ac3a2dea80a6"
const NATIVE_SRC = "https://pl30153477.effectivecpmnetwork.com/3cc50c95045bb9fe8591ac3a2dea80a6/invoke.js"

export default function AdsterraNative() {
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true

    const timer = setTimeout(() => {
      const s = document.createElement("script")
      s.async = true
      s.dataset.cfasync = "false"
      s.src = NATIVE_SRC
      document.body.appendChild(s)
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex justify-center my-6 lg:my-8">
      <div id={NATIVE_ID} className="w-full" style={{ maxWidth: 400 }} />
    </div>
  )
}
