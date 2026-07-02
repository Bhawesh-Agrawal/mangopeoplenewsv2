import { describe, it, expect } from 'vitest'
import { buildHreflang } from '../lib/seo'

describe('buildHreflang', () => {
  it('returns en-in and x-default keys for root path', () => {
    const result = buildHreflang('/', 'https://www.mangopeoplenews.com')
    expect(result).toEqual({
      'en-in': 'https://www.mangopeoplenews.com/',
      'x-default': 'https://www.mangopeoplenews.com/',
    })
  })

  it('returns correct hreflang for article path', () => {
    const result = buildHreflang('/article/some-slug', 'https://www.mangopeoplenews.com')
    expect(result).toEqual({
      'en-in': 'https://www.mangopeoplenews.com/article/some-slug',
      'x-default': 'https://www.mangopeoplenews.com/article/some-slug',
    })
  })

  it('returns correct hreflang for category path', () => {
    const result = buildHreflang('/category/markets', 'https://www.mangopeoplenews.com')
    expect(result).toEqual({
      'en-in': 'https://www.mangopeoplenews.com/category/markets',
      'x-default': 'https://www.mangopeoplenews.com/category/markets',
    })
  })

  it('handles different site URLs', () => {
    const result = buildHreflang('/about', 'https://staging.mangopeoplenews.com')
    expect(result).toEqual({
      'en-in': 'https://staging.mangopeoplenews.com/about',
      'x-default': 'https://staging.mangopeoplenews.com/about',
    })
  })

  it('handles user profile path', () => {
    const result = buildHreflang('/user/user-123', 'https://www.mangopeoplenews.com')
    expect(result).toEqual({
      'en-in': 'https://www.mangopeoplenews.com/user/user-123',
      'x-default': 'https://www.mangopeoplenews.com/user/user-123',
    })
  })

  it('always includes both en-in and x-default', () => {
    const result = buildHreflang('/any-path', 'https://example.com')
    expect(Object.keys(result)).toContain('en-in')
    expect(Object.keys(result)).toContain('x-default')
    expect(Object.keys(result)).toHaveLength(2)
  })

  it('both values are identical (self-referencing for single-domain)', () => {
    const result = buildHreflang('/article/test', 'https://www.mangopeoplenews.com')
    expect(result['en-in']).toBe(result['x-default'])
  })
})
