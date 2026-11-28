import type { Meta, StoryObj } from '@storybook/react-vite'
import { MarketChart } from '../components/MarketChart'
import { seedCandles } from '../data/market'

const meta = {
  title: 'FinVision/Charts/MarketChart',
  component: MarketChart,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { candles: seedCandles, symbol: 'AAPL' },
} satisfies Meta<typeof MarketChart>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const TechnologyAsset: Story = { args: { symbol: 'NVDA' } }
