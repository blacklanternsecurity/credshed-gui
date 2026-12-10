import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('axios', () => ({ default: vi.fn() }))
import axios from 'axios'
import mixin from '../../src/lib/mixin.js'

const m = mixin.methods

describe('is_email / is_domain', () => {
  it('matches the shapes the search bar accepts', () => {
    expect(m.is_email('alice@example.com')).toBe(true)
    expect(m.is_email('example.com')).toBe(false)
    expect(m.is_domain('example.com')).toBe(true)
    expect(m.is_domain('not a domain')).toBe(false)
  })
})

describe('axios wrapper', () => {
  beforeEach(() => {
    axios.mockReset()
    window.localStorage.setItem('access_token', 'tok')
    window.history.replaceState({}, '', '/')
  })
  it('prefixes VITE_API_URL, posts by default and sends the bearer token', async () => {
    axios.mockResolvedValue({ status: 200, data: {} })
    await m.axios('/search', { data: { query: 'x' } })
    const [url, config] = axios.mock.calls[0]
    expect(url).toBe(`${import.meta.env.VITE_API_URL}/search`)
    expect(config.method).toBe('post')
    expect(config.headers.Authorization).toBe('Bearer tok')
    expect(config.data).toEqual({ query: 'x' })
  })
  it('sends the user to /login on a 401', async () => {
    axios.mockRejectedValue({ response: { status: 401 } })
    await m.axios('/source/1', { method: 'get' })
    expect(window.location.pathname).toBe('/login')
  })
  it('does not throw on a network error (no error.response)', async () => {
    axios.mockRejectedValue(new Error('Network Error'))
    await expect(m.axios('/source/1', { method: 'get' })).resolves.toBeUndefined()
  })
})
