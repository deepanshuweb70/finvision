import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { seedAssets, type Asset } from '../data/market'

export type Theme = 'dark' | 'light' | 'contrast'
type FinanceState = {
  theme: Theme
  watchlist: string[]
  assets: Asset[]
  setTheme: (theme: Theme) => void
  toggleWatch: (symbol: string) => void
  addPosition: (symbol: string, shares: number, averageCost: number) => void
  removePosition: (symbol: string) => void
  applyTick: () => void
}

export const useFinanceStore = create<FinanceState>()(persist((set) => ({
  theme: 'dark',
  watchlist: ['AAPL', 'NVDA', 'MSFT', 'TSLA'],
  assets: seedAssets,
  setTheme: (theme) => set({ theme }),
  toggleWatch: (symbol) => set((state) => ({ watchlist: state.watchlist.includes(symbol) ? state.watchlist.filter((item) => item !== symbol) : [...state.watchlist, symbol] })),
  addPosition: (symbol, shares, averageCost) => set((state) => ({ assets: state.assets.map((asset) => {
    if (asset.symbol !== symbol) return asset
    const totalShares = asset.shares + shares
    const weightedCost = totalShares > 0 ? (asset.averageCost * asset.shares + averageCost * shares) / totalShares : averageCost
    return { ...asset, shares: totalShares, averageCost: weightedCost }
  }) })),
  removePosition: (symbol) => set((state) => ({ assets: state.assets.map((asset) => asset.symbol === symbol ? { ...asset, shares: 0 } : asset) })),
  applyTick: () => set((state) => ({ assets: state.assets.map((asset, index) => {
    const nudge = Math.sin(Date.now() / 5200 + index * 1.7) * asset.price * 0.00018
    const price = Math.max(0.01, asset.price + nudge)
    const change = price - (asset.price - asset.change)
    return { ...asset, price, change, changePercent: (change / (price - change)) * 100 }
  }) })),
}), { name: 'finvision-preferences', partialize: (state) => ({ theme: state.theme, watchlist: state.watchlist, assets: state.assets }) }))
