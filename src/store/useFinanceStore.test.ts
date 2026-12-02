import { beforeEach, describe, expect, it } from 'vitest'
import { seedAssets } from '../data/market'
import { useFinanceStore } from './useFinanceStore'

const resetStore = () => {
  localStorage.clear()
  useFinanceStore.setState({
    theme: 'dark',
    watchlist: ['AAPL', 'NVDA', 'MSFT', 'TSLA'],
    assets: structuredClone(seedAssets),
  })
}

describe('finance store', () => {
  beforeEach(resetStore)

  it('cycles persisted theme and toggles watchlist symbols', () => {
    const store = useFinanceStore.getState()
    store.setTheme('contrast')
    store.toggleWatch('AMZN')
    expect(useFinanceStore.getState().theme).toBe('contrast')
    expect(useFinanceStore.getState().watchlist).toContain('AMZN')
    useFinanceStore.getState().toggleWatch('AMZN')
    expect(useFinanceStore.getState().watchlist).not.toContain('AMZN')
  })

  it('combines new shares using a weighted average cost', () => {
    const before = useFinanceStore.getState().assets.find((asset) => asset.symbol === 'AAPL')!
    useFinanceStore.getState().addPosition('AAPL', 2, 100)
    const after = useFinanceStore.getState().assets.find((asset) => asset.symbol === 'AAPL')!
    expect(after.shares).toBe(before.shares + 2)
    expect(after.averageCost).toBeCloseTo((before.averageCost * before.shares + 200) / after.shares)
    expect(useFinanceStore.getState().assets.find((asset) => asset.symbol === 'NVDA')).toEqual(expect.objectContaining({ shares: 8 }))
  })

  it('removes holdings and applies a bounded market tick', () => {
    useFinanceStore.getState().removePosition('AAPL')
    const removed = useFinanceStore.getState().assets.find((asset) => asset.symbol === 'AAPL')!
    expect(removed.shares).toBe(0)

    const beforePrices = useFinanceStore.getState().assets.map((asset) => asset.price)
    useFinanceStore.getState().applyTick()
    const after = useFinanceStore.getState().assets
    expect(after.every((asset) => asset.price >= 0.01)).toBe(true)
    expect(after.some((asset, index) => asset.price !== beforePrices[index])).toBe(true)
    expect(after.every((asset) => Number.isFinite(asset.changePercent))).toBe(true)
  })
})
