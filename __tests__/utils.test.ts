import { describe, it, expect } from 'vitest'
import { formatCount, timeAgo, formatDate, hexToRgba, truncate, cloudinaryUrl, cloudinaryOptimizedUrl, cloudinaryCropUrl, cloudinaryCropSrcSet } from '../lib/utils'

describe('formatCount', () => {
  it('returns raw number for values under 1000', () => {
    expect(formatCount(0)).toBe('0')
    expect(formatCount(999)).toBe('999')
  })
  it('formats thousands as K', () => {
    expect(formatCount(1000)).toBe('1.0K')
    expect(formatCount(12400)).toBe('12.4K')
    expect(formatCount(999999)).toBe('1000.0K')
  })
  it('formats millions as M', () => {
    expect(formatCount(1_000_000)).toBe('1.0M')
    expect(formatCount(1_500_000)).toBe('1.5M')
  })
  it('handles edge case of 0', () => {
    expect(formatCount(0)).toBe('0')
  })
})

describe('hexToRgba', () => {
  it('converts hex to rgba correctly', () => {
    expect(hexToRgba('#FF0000', 0.5)).toBe('rgba(255,0,0,0.5)')
    expect(hexToRgba('#0A0A0A', 1)).toBe('rgba(10,10,10,1)')
    expect(hexToRgba('#C8820A', 0.1)).toBe('rgba(200,130,10,0.1)')
  })
  it('handles opacity of 0', () => {
    expect(hexToRgba('#000000', 0)).toBe('rgba(0,0,0,0)')
  })
})

describe('truncate', () => {
  it('returns full string when under word limit', () => {
    expect(truncate('hello world', 5)).toBe('hello world')
  })
  it('truncates with ellipsis when over word limit', () => {
    expect(truncate('hello world this is a test', 3)).toBe('hello world this\u2026')
  })
  it('returns empty string for empty input', () => {
    expect(truncate('', 3)).toBe('')
  })
  it('handles single word with limit 1', () => {
    expect(truncate('hello', 1)).toBe('hello')
  })
})

describe('cloudinaryUrl', () => {
  it('returns empty string for null/undefined', () => {
    expect(cloudinaryUrl(null, 100, 100)).toBe('')
    expect(cloudinaryUrl(undefined, 100, 100)).toBe('')
  })
  it('returns URL unchanged for non-cloudinary URLs', () => {
    const url = 'https://example.com/image.jpg'
    expect(cloudinaryUrl(url, 100, 100)).toBe(url)
  })
  it('injects transformation params into cloudinary URL', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v123/photo.jpg'
    const result = cloudinaryUrl(url, 200, 150)
    expect(result).toContain('w_200')
    expect(result).toContain('h_150')
    expect(result).toContain('c_limit')
    expect(result).not.toContain('c_fill')
    expect(result).not.toContain('g_auto')
    expect(result).toContain('f_auto')
    expect(result).toContain('q_auto')
  })
  it('preserves upload version and filename', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v123/photo.jpg'
    const result = cloudinaryUrl(url, 100, 100)
    expect(result).toContain('/v123/')
    expect(result).toContain('photo.jpg')
  })
})

describe('cloudinaryOptimizedUrl', () => {
  it('returns empty string for null/undefined', () => {
    expect(cloudinaryOptimizedUrl(null)).toBe('')
    expect(cloudinaryOptimizedUrl(undefined)).toBe('')
  })
  it('returns URL unchanged for non-cloudinary URLs', () => {
    const url = 'https://example.com/image.jpg'
    expect(cloudinaryOptimizedUrl(url)).toBe(url)
  })
  it('injects only f_auto,q_auto — no dimensions, no crop', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v123/photo.jpg'
    const result = cloudinaryOptimizedUrl(url)
    expect(result).toContain('f_auto')
    expect(result).toContain('q_auto')
    expect(result).not.toContain('c_fill')
    expect(result).not.toContain('c_limit')
    expect(result).not.toContain('w_')
    expect(result).not.toContain('h_')
  })
})

describe('timeAgo', () => {
  it('returns "just now" for less than a minute', () => {
    expect(timeAgo(new Date().toISOString())).toBe('just now')
  })
  it('returns minutes for < 1 hour', () => {
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
    expect(timeAgo(fiveMinAgo)).toBe('5m ago')
  })
  it('returns hours for < 24 hours', () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    expect(timeAgo(twoHoursAgo)).toBe('2h ago')
  })
  it('returns days for < 7 days', () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    expect(timeAgo(threeDaysAgo)).toBe('3d ago')
  })
  it('returns formatted date for 7+ days ago', () => {
    const oldDate = '2025-01-15T00:00:00.000Z'
    const result = timeAgo(oldDate)
    expect(result).toContain('Jan')
    expect(result).toContain('2025')
  })
})

describe('formatDate', () => {
  it('formats ISO string to en-IN locale date', () => {
    const result = formatDate('2025-03-11T00:00:00.000Z')
    expect(result).toContain('Mar')
    expect(result).toContain('2025')
  })
  it('returns a string', () => {
    const result = formatDate(new Date().toISOString())
    expect(typeof result).toBe('string')
  })
})

describe('cloudinaryCropUrl', () => {
  const testUrl = 'https://res.cloudinary.com/demo/image/upload/v123/photo.jpg'

  it('returns empty string for null/undefined url', () => {
    expect(cloudinaryCropUrl(null, null, 800, 450)).toBe('')
    expect(cloudinaryCropUrl(undefined, null, 800, 450)).toBe('')
  })

  it('returns URL unchanged for non-cloudinary URLs', () => {
    const url = 'https://example.com/image.jpg'
    expect(cloudinaryCropUrl(url, null, 800, 450)).toBe(url)
  })

  it('uses c_limit when crop is null — no server-side crop', () => {
    const result = cloudinaryCropUrl(testUrl, null, 800, 450)
    expect(result).toContain('w_800,h_450,c_limit,f_auto,q_auto')
    expect(result).not.toContain('c_fill')
    expect(result).not.toContain('g_auto')
  })

  it('uses c_limit when crop exists — CSS handles focal point', () => {
    const crop = { x: 80, y: 50, zoom: 1.5 }
    const result = cloudinaryCropUrl(testUrl, crop, 800, 450)
    expect(result).toContain('w_800,h_450,c_limit,f_auto,q_auto')
    expect(result).not.toContain('c_fill')
    expect(result).not.toContain('g_auto')
  })

  it('does not scale dimensions by zoom (zoom is CSS-only)', () => {
    const crop = { x: 50, y: 50, zoom: 2 }
    const result = cloudinaryCropUrl(testUrl, crop, 800, 450)
    expect(result).toContain('w_800,h_450,c_limit')
    expect(result).not.toContain('w_1600')
  })

  it('both null and non-null crop produce identical c_limit transform', () => {
    const crop = { x: 33, y: 67, zoom: 1 }
    const withCrop    = cloudinaryCropUrl(testUrl, crop, 800, 450)
    const withoutCrop = cloudinaryCropUrl(testUrl, null, 800, 450)
    expect(withCrop).toBe(withoutCrop)
  })
})

describe('cloudinaryCropSrcSet', () => {
  const testUrl = 'https://res.cloudinary.com/demo/image/upload/v123/photo.jpg'

  it('returns empty string for null/undefined url', () => {
    expect(cloudinaryCropSrcSet(null, null, 800, 450)).toBe('')
  })

  it('returns empty string for non-cloudinary URLs', () => {
    expect(cloudinaryCropSrcSet('https://example.com/img.jpg', null, 800, 450)).toBe('')
  })

  it('generates srcSet with 3 breakpoints', () => {
    const result = cloudinaryCropSrcSet(testUrl, null, 800, 450)
    expect(result).toContain('480w')
    expect(result).toContain('768w')
    expect(result).toContain('1200w')
  })

  it('uses c_limit in srcSet when crop is null — no server-side crop', () => {
    const result = cloudinaryCropSrcSet(testUrl, null, 800, 450)
    const entries = result.split(', ')
    entries.forEach(entry => {
      expect(entry).toContain('c_limit')
      expect(entry).not.toContain('c_fill')
      expect(entry).not.toContain('g_auto')
    })
  })

  it('uses c_limit in srcSet when crop exists — same as null crop', () => {
    const crop = { x: 75, y: 25, zoom: 2 }
    const result = cloudinaryCropSrcSet(testUrl, crop, 800, 450)
    const entries = result.split(', ')
    expect(entries.length).toBe(3)
    entries.forEach(entry => {
      expect(entry).toContain('c_limit')
      expect(entry).not.toContain('c_fill')
      expect(entry).not.toContain('g_auto')
    })
  })

  it('both null and non-null crop produce identical srcSet', () => {
    const crop = { x: 50, y: 50, zoom: 1.5 }
    const withCrop    = cloudinaryCropSrcSet(testUrl, crop, 800, 450)
    const withoutCrop = cloudinaryCropSrcSet(testUrl, null, 800, 450)
    expect(withCrop).toBe(withoutCrop)
  })
})
