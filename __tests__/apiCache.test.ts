import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiCache, TTL } from '../lib/apiCache'

beforeEach(() => {
  // Clear cache between tests by getting a key that doesn't exist then invalidating
  // Since we can't directly clear, we invalidate a known prefix
  apiCache.invalidate('')
})

describe('apiCache.get and apiCache.set', () => {
  it('stores and retrieves a value', () => {
    apiCache.set('test:key', { foo: 'bar' }, TTL.LIST)
    expect(apiCache.get('test:key')).toEqual({ foo: 'bar' })
  })

  it('returns null for missing key', () => {
    expect(apiCache.get('nonexistent')).toBeNull()
  })

  it('returns null for expired entries', () => {
    apiCache.set('test:expires', 'data', -1)
    expect(apiCache.get('test:expires')).toBeNull()
  })

  it('stores primitive values', () => {
    apiCache.set('test:string', 'hello', TTL.LIST)
    apiCache.set('test:number', 42, TTL.LIST)
    apiCache.set('test:boolean', true, TTL.LIST)
    expect(apiCache.get<string>('test:string')).toBe('hello')
    expect(apiCache.get<number>('test:number')).toBe(42)
    expect(apiCache.get<boolean>('test:boolean')).toBe(true)
  })

  it('stores arrays', () => {
    const arr = [1, 2, 3]
    apiCache.set('test:array', arr, TTL.LIST)
    expect(apiCache.get<number[]>('test:array')).toEqual([1, 2, 3])
  })

  it('stores null values', () => {
    apiCache.set('test:null', null, TTL.LIST)
    expect(apiCache.get('test:null')).toBeNull()
  })
})

describe('apiCache.invalidate', () => {
  it('removes entries matching prefix', () => {
    apiCache.set('articles:1', 'a', TTL.LIST)
    apiCache.set('articles:2', 'b', TTL.LIST)
    apiCache.set('categories:all', 'c', TTL.LIST)
    apiCache.invalidate('articles')
    expect(apiCache.get('articles:1')).toBeNull()
    expect(apiCache.get('articles:2')).toBeNull()
    expect(apiCache.get('categories:all')).toBe('c')
  })

  it('removes all entries with empty prefix', () => {
    apiCache.set('key1', 1, TTL.LIST)
    apiCache.set('key2', 2, TTL.LIST)
    apiCache.invalidate('')
    expect(apiCache.get('key1')).toBeNull()
    expect(apiCache.get('key2')).toBeNull()
  })
})

describe('apiCache.getOrFetch', () => {
  it('returns cached value without calling fetcher', async () => {
    const fetcher = vi.fn().mockResolvedValue('fresh')
    apiCache.set('test:gof', 'cached', TTL.LIST)
    const result = await apiCache.getOrFetch('test:gof', fetcher, TTL.LIST)
    expect(result).toBe('cached')
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('calls fetcher on cache miss and stores result', async () => {
    const fetcher = vi.fn().mockResolvedValue('fresh-data')
    const result = await apiCache.getOrFetch('test:gof-miss', fetcher, TTL.LIST)
    expect(result).toBe('fresh-data')
    expect(fetcher).toHaveBeenCalledTimes(1)
    // Verify it's now cached
    expect(apiCache.get('test:gof-miss')).toBe('fresh-data')
  })

  it('deduplicates concurrent requests for the same key', async () => {
    let callCount = 0
    const fetcher = vi.fn().mockImplementation(async () => {
      callCount++
      await new Promise(r => setTimeout(r, 50))
      return `result-${callCount}`
    })
    const [r1, r2] = await Promise.all([
      apiCache.getOrFetch('test:dedup', fetcher, TTL.LIST),
      apiCache.getOrFetch('test:dedup', fetcher, TTL.LIST),
    ])
    expect(callCount).toBe(1)
    expect(r1).toBe('result-1')
    expect(r2).toBe('result-1')
  })
})

describe('apiCache.getStaleOrFetch', () => {
  it('returns fresh data without calling fetcher', () => {
    apiCache.set('test:stale-fresh', 'fresh', TTL.LIST)
    const result = apiCache.getStaleOrFetch('test:stale-fresh', async () => 'new', TTL.LIST)
    expect(result).toBe('fresh')
  })

  it('returns null on full miss when no stale entry', () => {
    const result = apiCache.getStaleOrFetch('test:stale-miss', async () => 'data', TTL.LIST)
    expect(result).toBeNull()
  })

  it('returns stale data and triggers background refresh', async () => {
    // Set an entry that will appear stale (past TTL)
    // We do this by setting with -1 TTL then checking
    apiCache.set('test:stale-hit', 'stale-value', -1)
    const freshFetcher = vi.fn().mockResolvedValue('fresh-value')
    const onFresh = vi.fn()

    // This should return the stale data
    const result = apiCache.getStaleOrFetch('test:stale-hit', freshFetcher, TTL.LIST, onFresh)
    expect(result).toBe('stale-value')

    // Wait for background refresh
    await vi.waitFor(() => {
      expect(freshFetcher).toHaveBeenCalledTimes(1)
    })
  })
})
