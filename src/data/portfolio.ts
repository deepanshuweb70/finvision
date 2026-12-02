import type { Asset } from './market'

export type PortfolioSummary = {
  marketValue: number
  costBasis: number
  profitLoss: number
  returnPercent: number
}

export function summarizePortfolio(assets: Asset[]): PortfolioSummary {
  const active = assets.filter((asset) => asset.shares > 0)
  const marketValue = active.reduce((sum, asset) => sum + asset.price * asset.shares, 0)
  const costBasis = active.reduce((sum, asset) => sum + asset.averageCost * asset.shares, 0)
  const profitLoss = marketValue - costBasis

  return {
    marketValue,
    costBasis,
    profitLoss,
    returnPercent: costBasis === 0 ? 0 : (profitLoss / costBasis) * 100,
  }
}

export function createPortfolioCsv(assets: Asset[]): string {
  const rows = [
    ['Symbol', 'Company', 'Shares', 'Average cost', 'Price', 'Market value', 'Return'],
    ...assets
      .filter((asset) => asset.shares > 0)
      .map((asset) => [
        asset.symbol,
        asset.name,
        String(asset.shares),
        asset.averageCost.toFixed(2),
        asset.price.toFixed(2),
        (asset.price * asset.shares).toFixed(2),
        ((asset.price - asset.averageCost) * asset.shares).toFixed(2),
      ]),
  ]

  return rows
    .map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(','))
    .join('\n')
}
