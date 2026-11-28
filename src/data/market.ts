export type Asset = {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  volume: string
  color: string
  shares: number
  averageCost: number
}

export type Candle = { time: string; open: number; high: number; low: number; close: number; volume: number }

export const seedAssets: Asset[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 189.84, change: 2.31, changePercent: 1.23, volume: '48.2M', color: '#a7b4ff', shares: 24, averageCost: 172.2 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 875.28, change: 18.42, changePercent: 2.15, volume: '39.7M', color: '#87c96b', shares: 8, averageCost: 812.5 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', price: 425.22, change: -1.64, changePercent: -0.38, volume: '21.5M', color: '#65a9e8', shares: 12, averageCost: 402.8 },
  { symbol: 'TSLA', name: 'Tesla, Inc.', price: 172.63, change: -3.87, changePercent: -2.19, volume: '62.1M', color: '#f08a91', shares: 15, averageCost: 184.1 },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', price: 183.32, change: 0.92, changePercent: 0.5, volume: '31.8M', color: '#e7b762', shares: 10, averageCost: 176.45 },
]

const closingPrices = [178.2, 179.1, 177.8, 181.4, 180.2, 182.6, 181.9, 184.2, 183.1, 186.5, 185.4, 187.2, 186.1, 189.8, 188.6, 191.4, 190.2, 189.84]
export const seedCandles: Candle[] = closingPrices.map((close, index) => {
  const open = index === 0 ? close - 0.8 : closingPrices[index - 1]
  const wobble = [0.9, 0.55, 1.1, 0.7][index % 4]
  return { time: `${9 + Math.floor(index / 4)}:${String((index % 4) * 15).padStart(2, '0')}`, open, close, high: Math.max(open, close) + wobble, low: Math.min(open, close) - wobble * 0.72, volume: 160 + ((index * 73) % 240) }
})

export const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value)
