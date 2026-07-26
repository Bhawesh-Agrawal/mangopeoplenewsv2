import { useState, useLayoutEffect, useRef } from "react"

const BULLET_SPACING_PX = 12
const CHROME_PX = 162

interface StoryLayout {
  imageHeightPercent: number
  fontSize: number
  visibleBullets: number
}

function parseBullets(content: string | null): string[] {
  if (!content) return []
  return content
    .split(/\s*[•\u2022\u25CF\u25AA]\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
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

export function useStoryLayout(content: string | null): {
  layout: StoryLayout
  containerRef: React.RefObject<HTMLDivElement | null>
  measureRef: React.RefObject<HTMLDivElement | null>
} {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const measureRef = useRef<HTMLDivElement | null>(null)
  const [layout, setLayout] = useState<StoryLayout>({
    imageHeightPercent: 35,
    fontSize: 15,
    visibleBullets: parseBullets(content).length,
  })

  useLayoutEffect(() => {
    const el = containerRef.current
    const mEl = measureRef.current
    if (!el || !mEl) return

    const bullets = parseBullets(content)
    if (bullets.length === 0) {
      setLayout({ imageHeightPercent: 35, fontSize: 15, visibleBullets: 0 })
      return
    }

    const containerWidth = el.getBoundingClientRect().width
    if (containerWidth <= 0) return

    const vh = window.innerHeight
    const textWidth = containerWidth - 40
    mEl.style.width = `${textWidth}px`

    for (const cfg of CONFIGS) {
      const available = vh * (1 - cfg.image / 100) - CHROME_PX
      if (available <= 0) continue

      mEl.style.fontSize = `${cfg.font}px`
      mEl.innerHTML = buildBulletHTML(bullets, cfg.font, bullets.length)
      const textH = mEl.scrollHeight

      if (textH <= available) {
        setLayout({
          imageHeightPercent: cfg.image,
          fontSize: cfg.font,
          visibleBullets: bullets.length,
        })
        return
      }
    }

    const minImage = 15
    const minFont = 13
    const available = vh * (1 - minImage / 100) - CHROME_PX

    for (let n = bullets.length; n >= 1; n--) {
      mEl.style.fontSize = `${minFont}px`
      mEl.innerHTML = buildBulletHTML(bullets, minFont, n)
      const textH = mEl.scrollHeight
      if (textH <= available) {
        setLayout({
          imageHeightPercent: minImage,
          fontSize: minFont,
          visibleBullets: n,
        })
        return
      }
    }

    setLayout({ imageHeightPercent: minImage, fontSize: minFont, visibleBullets: 1 })
  }, [content])

  return { layout, containerRef, measureRef }
}
