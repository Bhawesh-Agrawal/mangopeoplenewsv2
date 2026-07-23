const STORAGE_KEY = "mpn_viewed_stories"
const MAX_IDS = 200

export function getViewedStoryIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function markStoryAsViewed(id: string): void {
  try {
    const current = getViewedStoryIds()
    if (current.includes(id)) return
    const updated = [id, ...current].slice(0, MAX_IDS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // localStorage unavailable — silently ignore
  }
}

export function clearViewedStories(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // localStorage unavailable — silently ignore
  }
}
