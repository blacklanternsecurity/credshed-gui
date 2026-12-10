import { describe, it, expect, vi } from 'vitest'
import { debounce, human_filesize, safe_redirect } from '../../src/lib/util.js'

describe('human_filesize', () => {
  it('formats bytes', () => {
    expect(human_filesize(512)).toBe('512 B')
    expect(human_filesize(1536)).toBe('1.5 KB')
    expect(human_filesize(5 * 1024 * 1024)).toBe('5 MB')
  })
})

describe('debounce', () => {
  it('calls once at the leading edge within the wait', () => {
    vi.useFakeTimers()
    const f = vi.fn(); const d = debounce(f, 100)
    d(); d(); d()
    expect(f).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(150); d()
    expect(f).toHaveBeenCalledTimes(2)
    vi.useRealTimers()
  })
})

describe('safe_redirect (post-login target)', () => {
  const origin = 'https://credshed.example.com'
  it('keeps same-origin paths, query and hash', () => {
    expect(safe_redirect('/source/1', origin)).toBe('/source/1')
    expect(safe_redirect('https://credshed.example.com/query/a?x=1#h', origin)).toBe('/query/a?x=1#h')
  })
  it('sends everything else to /', () => {
    expect(safe_redirect('javascript:alert(1)', origin)).toBe('/')
    expect(safe_redirect('JaVaScRiPt:alert(1)', origin)).toBe('/')
    expect(safe_redirect('https://evil.example.net/', origin)).toBe('/')
    expect(safe_redirect('//evil.example.net/x', origin)).toBe('/')
    expect(safe_redirect('data:text/html,<script>1</script>', origin)).toBe('/')
  })
  it('sends same-origin paths that resolve to // to /', () => {
    expect(safe_redirect('/.//evil.example.net/x', origin)).toBe('/')
    expect(safe_redirect('/a/..//evil.example.net', origin)).toBe('/')
    expect(safe_redirect('/%2e//evil.example.net', origin)).toBe('/')
    expect(safe_redirect('https://credshed.example.com//evil.example.net', origin)).toBe('/')
    expect(safe_redirect('https://credshed.example.com:443//evil.example.net', origin)).toBe('/')
  })
})
