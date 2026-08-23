const BULLET_RE = /\s*[•\u2022\u25CF\u25AA]\s*/

export function isHtmlContent(content: string): boolean {
  return /<[a-z][\s\S]*>/i.test(content)
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim()
}

function hasListTags(html: string): boolean {
  return /<\s*(ul|ol)\b/i.test(html)
}

export function parseStoryBullets(content: string | null): string[] {
  if (!content) return []
  if (isHtmlContent(content)) {
    if (hasListTags(content)) return []
    return stripHtml(content)
      .split(BULLET_RE)
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return content
    .split(BULLET_RE)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function convertBulletsToHtml(content: string | null): string {
  if (!content) return ""
  if (isHtmlContent(content)) return content
  const bullets = content
    .split(BULLET_RE)
    .map((s) => s.trim())
    .filter(Boolean)
  if (bullets.length === 0) return content
  return "<ul>" + bullets.map((b) => `<li><p>${b}</p></li>`).join("") + "</ul>"
}

export function storyHasStyledBullets(content: string | null): boolean {
  if (!content) return false
  if (!isHtmlContent(content)) return true
  return !hasListTags(content)
}
