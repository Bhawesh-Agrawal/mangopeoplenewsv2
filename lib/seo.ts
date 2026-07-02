export function buildHreflang(path: string, siteUrl: string): Record<string, string> {
  const fullUrl = `${siteUrl}${path}`
  return {
    "en-in": fullUrl,
    "x-default": fullUrl,
  }
}
