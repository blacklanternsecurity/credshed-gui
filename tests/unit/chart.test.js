import { describe, it, expect } from 'vitest'
import { pie_config, bar_config } from '../../src/lib/chart.js'

const labels = ['example.com', 'example.org']
const counts = [120, 40]

describe('pie_config (Chart.js 4 shape)', () => {
  const c = pie_config('Top Leaks', labels, counts)
  it('is a pie with one dataset', () => {
    expect(c.type).toBe('pie')
    expect(c.data.datasets).toHaveLength(1)
    expect(c.data.datasets[0].data).toEqual(counts)
    expect(c.data.datasets[0].backgroundColor).toHaveLength(2)
  })
  it('puts title and legend under options.plugins with v4 font keys', () => {
    expect(c.options.plugins.title).toMatchObject({ display: true, text: 'Top Leaks', color: 'white', font: { size: 22 } })
    expect(c.options.plugins.legend).toMatchObject({ position: 'bottom', labels: { color: 'white', font: { size: 18 } } })
  })
  it('carries no Chart.js 2 keys', () => {
    expect(c.options.title).toBeUndefined()
    expect(c.options.legend).toBeUndefined()
    expect(JSON.stringify(c)).not.toMatch(/fontColor|fontSize/)
  })
})

describe('bar_config (Chart.js 4 shape)', () => {
  const c = bar_config('', labels, counts, 'Domain', 'Count')
  it('uses scales.x / scales.y with titles and tick colours', () => {
    expect(c.options.scales.x.title).toMatchObject({ display: true, text: 'Domain', color: 'white' })
    expect(c.options.scales.y.title).toMatchObject({ display: true, text: 'Count', color: 'white' })
    expect(c.options.scales.y.beginAtZero).toBe(true)
    expect(c.options.scales.x.ticks.color).toBe('white')
  })
  it('hides the legend and carries no Chart.js 2 axis arrays', () => {
    expect(c.options.plugins.legend.display).toBe(false)
    expect(c.options.scales.xAxes).toBeUndefined()
    expect(c.options.scales.yAxes).toBeUndefined()
  })
})
