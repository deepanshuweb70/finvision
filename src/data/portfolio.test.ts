import { describe, expect, it } from 'vitest'
import { seedAssets } from './market'
import { createPortfolioCsv, summarizePortfolio } from './portfolio'

describe('portfolio calculations', () => {
  it('calculates market value, cost basis, P&L, and return for active positions', () => {
    expect(summarizePortfolio([
      { ...seedAssets[0]!, price: 12, averageCost: 10, shares: 3 },
      { ...seedAssets[1]!, price: 100, averageCost: 110, shares: 2 },
      { ...seedAssets[2]!, price: 500, averageCost: 1, shares: 0 },
    ])).toMatchObject({ marketValue: 236, costBasis: 250, profitLoss: -14 })
    expect(summarizePortfolio([
      { ...seedAssets[0]!, price: 12, averageCost: 10, shares: 3 },
      { ...seedAssets[1]!, price: 100, averageCost: 110, shares: 2 },
    ]).returnPercent).toBeCloseTo(-5.6)
  })

  it('returns a zero percentage for an empty portfolio', () => {
    expect(summarizePortfolio([])).toEqual({ marketValue: 0, costBasis: 0, profitLoss: 0, returnPercent: 0 })
  })
})

describe('portfolio CSV', () => {
  it('exports only active positions and escapes quotes in names', () => {
    const csv = createPortfolioCsv([
      { ...seedAssets[0]!, name: 'Company "One"', shares: 2 },
      { ...seedAssets[1]!, shares: 0 },
    ])

    expect(csv.split('\n')).toHaveLength(2)
    expect(csv).toContain('"Company ""One"""')
    expect(csv).toContain('"2"')
    expect(csv).not.toContain('"NVDA"')
  })
})
