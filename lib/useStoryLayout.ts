import { useState, useLayoutEffect, useRef, useCallback } from "react"
import { parseStoryBullets, isHtmlContent } from "@/lib/storyContent"

const BULLET_SPACING_PX = 12
const CHROME_PX = 191

interface StoryLayout {
  imageHeightPercent: number
  fontSize: number
  visibleBullets: number
}

function hasListTags(content: string): boolean {
  return /<\s*(ul|ol)\b/i.test(content)
}

function buildBulletHTML(bullets: string[], fontSize: number, maxBullets: number): string {
  const visible = bullets.slice(0, maxBullets)
  return visible
    .map((line, i) => {
      const mb = i < visible.length - 1 ? `margin-bottom:${BULLET_SPACING_PX}px` : ""
      return `<p style="display:flex;gap:6px;line-height:1.625;font-size:${fontSize}px;word-break:break-word;overflow-wrap:break-word;${mb}"><span style="flex-shrink:0">•</span><span>${line.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</span></p>`
    })
    .join("")
}

const CONFIGS: Array<{ image: number; font: number }> = [
  { image: 35, font: 15 },
  { image: 25, font: 15 },
  { image: 20, font: 15 },
  { image: 20, font: 13 },
  { image: 15, font: 13 },
]

function getVh(): number {
  return window.visualViewport?.height ?? window.innerHeight
}

function measureLayout(
  content: string | null,
  containerEl: HTMLDivElement,
  measureEl: HTMLDivElement,
): StoryLayout {
  const containerWidth = containerEl.getBoundingClientRect().width
  if (containerWidth <= 0 || !content) return { imageHeightPercent: 35, fontSize: 15, visibleBullets: 0 }

  const vh = getVh()
  const textWidth = containerWidth - 40
  measureEl.style.width = `${textWidth}px`

  const isHtml = content ? isHtmlContent(content) : false
  const isList = content ? hasListTags(content) : false

  if (isHtml && isList) {
    measureEl.classList.add("story-content-mobile")

    for (const cfg of CONFIGS) {
      const available = vh * (1 - cfg.image / 100) - CHROME_PX
      if (available <= 0) continue

      measureEl.style.fontSize = `${cfg.font}px`
      measureEl.innerHTML = content
      const textH = measureEl.scrollHeight

      if (textH <= available) {
        measureEl.classList.remove("story-content-mobile")
        measureEl.innerHTML = ""
        return { imageHeightPercent: cfg.image, fontSize: cfg.font, visibleBullets: 0 }
      }
    }

    const minImage = 15
    const minFont = 13
    measureEl.classList.remove("story-content-mobile")
    measureEl.innerHTML = ""
    return { imageHeightPercent: minImage, fontSize: minFont, visibleBullets: 0 }
  }

  measureEl.classList.remove("story-content-mobile")

  const bullets = parseStoryBullets(content)
  if (bullets.length === 0) {
    measureEl.innerHTML = ""
    return { imageHeightPercent: 35, fontSize: 15, visibleBullets: 0 }
  }

  for (const cfg of CONFIGS) {
    const available = vh * (1 - cfg.image / 100) - CHROME_PX
    if (available <= 0) continue

    measureEl.style.fontSize = `${cfg.font}px`
    measureEl.innerHTML = buildBulletHTML(bullets, cfg.font, bullets.length)
    const textH = measureEl.scrollHeight

    if (textH <= available) {
      measureEl.innerHTML = ""
      return {
        imageHeightPercent: cfg.image,
        fontSize: cfg.font,
        visibleBullets: bullets.length,
      }
    }
  }

  const minImage = 15
  const minFont = 13
  const available = vh * (1 - minImage / 100) - CHROME_PX

  for (let n = bullets.length; n >= 1; n--) {
    measureEl.style.fontSize = `${minFont}px`
    measureEl.innerHTML = buildBulletHTML(bullets, minFont, n)
    const textH = measureEl.scrollHeight
    if (textH <= available) {
      measureEl.innerHTML = ""
      return {
        imageHeightPercent: minImage,
        fontSize: minFont,
        visibleBullets: n,
      }
    }
  }

  measureEl.innerHTML = ""
  return { imageHeightPercent: minImage, fontSize: minFont, visibleBullets: 1 }
}

function shrinkLayout(prev: StoryLayout): StoryLayout | null {
  const isHtml = prev.visibleBullets === 0
  const currentIdx = CONFIGS.findIndex(
    (c) => c.image === prev.imageHeightPercent && c.font === prev.fontSize,
  )
  if (currentIdx >= 0 && currentIdx < CONFIGS.length - 1) {
    const next = CONFIGS[currentIdx + 1]
    return { imageHeightPercent: next.image, fontSize: next.font, visibleBullets: prev.visibleBullets }
  }
  if (isHtml) return null
  if (prev.visibleBullets > 1) {
    return { ...prev, visibleBullets: prev.visibleBullets - 1 }
  }
  return null
}

export function useStoryLayout(content: string | null): {
  layout: StoryLayout
  containerRef: React.RefObject<HTMLDivElement | null>
  measureRef: React.RefObject<HTMLDivElement | null>
  contentRef: React.RefObject<HTMLDivElement | null>
} {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const measureRef = useRef<HTMLDivElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const [layout, setLayout] = useState<StoryLayout>({
    imageHeightPercent: 35,
    fontSize: 15,
    visibleBullets: parseStoryBullets(content).length,
  })

  const runMeasure = useCallback(() => {
    const el = containerRef.current
    const mEl = measureRef.current
    if (!el || !mEl) return
    setLayout(measureLayout(content, el, mEl))
  }, [content])

  useLayoutEffect(() => {
    runMeasure()

    const cardRoot = containerRef.current?.parentElement
    if (!cardRoot) return

    const ro = new ResizeObserver(() => runMeasure())
    ro.observe(cardRoot)
    return () => ro.disconnect()
  }, [runMeasure])

  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) return
    if (el.scrollHeight > el.clientHeight + 1) {
      setLayout((prev) => shrinkLayout(prev) ?? prev)
    }
  }, [layout])

  return { layout, containerRef, measureRef, contentRef }
}
