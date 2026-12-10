import { describe, it, expect } from 'vitest'
import router from '../../src/lib/router.js'

describe('router', () => {
  it.each([
    ['/', 'search'],
    ['/login', 'login'],
    ['/source/7', 'sourcestats'],
    ['/query/example.com', 'querystats'],
  ])('%s resolves to %s', (path, name) => {
    expect(router.resolve(path).name).toBe(name)
  })
})
