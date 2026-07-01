const NATIVE_CONTAINER_ID = "container-3cc50c95045bb9fe8591ac3a2dea80a6"
const BANNER_AD_KEY = "d6e86cf02fe889b919c4b77553264518"
const MOBILE_BANNER_AD_KEY = "8d055c53f1c74b83fa3b87dec958f87b"

export interface AdSlotConfig {
  type: "banner" | "native"
  adKey?: string
  width?: number
  height?: number
  containerId?: string
  minHeight?: number
}

export interface ProcessedArticleBody {
  modifiedBody: string | null
  adSlots: AdSlotInfo[]
}

export interface AdSlotInfo {
  id: string
  type: "banner" | "native"
  adKey?: string
  width?: number
  height?: number
  containerId?: string
  minHeight?: number
}

interface ArticleBodyConfig {
  afterParagraph2?: AdSlotConfig
  atMidpoint?: AdSlotConfig
}

function findClosingPTag(body: string, openTagStart: number): number {
  let i = openTagStart
  while (i < body.length) {
    const nextClose = body.indexOf("</p>", i)
    if (nextClose === -1) return body.length
    const afterClose = nextClose + 4
    const afterTag = body.slice(afterClose, afterClose + 10).trimStart()
    if (afterTag[0] !== " ") {
      return afterClose
    }
    i = afterClose
  }
  return body.length
}

export function processArticleBody(body: string, config: ArticleBodyConfig): ProcessedArticleBody {
  if (!body) {
    return { modifiedBody: null, adSlots: [] }
  }

  const pPositions: number[] = []
  const pEndPositions: number[] = []
  const pRegex = /<p[\s>]/gi
  let match: RegExpExecArray | null

  while ((match = pRegex.exec(body)) !== null) {
    const closePos = findClosingPTag(body, match.index)
    pPositions.push(match.index)
    pEndPositions.push(closePos)
  }

  const totalParagraphs = pPositions.length

  if (totalParagraphs < 3) {
    return { modifiedBody: body, adSlots: [] }
  }

  const insertions: { position: number; slotId: string; config: AdSlotConfig }[] = []

  if (config.afterParagraph2 && totalParagraphs >= 3) {
    const afterP2Pos = pEndPositions[1]
    const slotId = "ad-article-after-p2"
    insertions.push({ position: afterP2Pos, slotId, config: config.afterParagraph2 })
  }

  if (config.atMidpoint) {
    const midIndex = Math.floor(totalParagraphs * 0.5)
    const clampedMid = Math.max(2, midIndex)
    const afterMidPos = pEndPositions[clampedMid]
    const slotId = "ad-article-midpoint"
    insertions.push({ position: afterMidPos, slotId, config: config.atMidpoint })
  }

  insertions.sort((a, b) => b.position - a.position)

  let modifiedBody = body
  const adSlots: AdSlotInfo[] = []

  for (const ins of insertions) {
    const adHtml = buildAdContainerHtml(ins.slotId, ins.config)
    modifiedBody =
      modifiedBody.slice(0, ins.position) + adHtml + modifiedBody.slice(ins.position)

    adSlots.unshift({
      id: ins.slotId,
      type: ins.config.type,
      adKey: ins.config.adKey,
      width: ins.config.width,
      height: ins.config.height,
      containerId: ins.config.containerId,
      minHeight: ins.config.minHeight,
    })
  }

  return { modifiedBody, adSlots }
}

function buildAdContainerHtml(slotId: string, config: AdSlotConfig): string {
  const minHeight = config.minHeight ?? config.height ?? 250
  const marginClass = "margin:24px 0;"

  if (config.type === "native") {
    const containerId = config.containerId ?? NATIVE_CONTAINER_ID
    return `<div id="${slotId}" class="ad-slot" style="${marginClass}min-height:${minHeight}px;background:var(--bg-subtle);border-radius:12px;display:flex;align-items:center;justify-content:center"><div id="${containerId}" class="w-full" style="max-width:400px"></div></div>`
  }

  return `<div id="${slotId}" class="ad-slot" style="${marginClass}min-height:${minHeight}px;background:var(--bg-subtle);border-radius:12px"></div>`
}

export function getDefaultArticleAdConfig(): ArticleBodyConfig {
  return {
    afterParagraph2: {
      type: "banner",
      adKey: MOBILE_BANNER_AD_KEY,
      width: 300,
      height: 250,
      minHeight: 250,
    },
    atMidpoint: {
      type: "banner",
      adKey: BANNER_AD_KEY,
      width: 300,
      height: 250,
      minHeight: 250,
    },
  }
}

export { NATIVE_CONTAINER_ID, BANNER_AD_KEY, MOBILE_BANNER_AD_KEY }
