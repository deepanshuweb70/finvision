import { useEffect, useMemo, useRef, useState } from 'react'
import { CandlestickSeries, ColorType, createChart, HistogramSeries, type UTCTimestamp } from 'lightweight-charts'
import type { Candle } from '../data/market'
import { useFinanceStore } from '../store/useFinanceStore'
import styles from './MarketChart.module.css'

type Props = { candles: Candle[]; symbol: string }
const ranges = ['1D', '1W', '1M', '3M', '1Y'] as const

export function MarketChart({ candles, symbol }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [range, setRange] = useState<(typeof ranges)[number]>('1D')
  const theme = useFinanceStore((state) => state.theme)
  const chartData = useMemo(() => {
    const size = range === '1D' ? 1 : range === '1W' ? 2 : range === '1M' ? 4 : range === '3M' ? 8 : 12
    const groups: Candle[] = []
    for (let index = 0; index < candles.length; index += size) {
      const group = candles.slice(index, index + size)
      const first = group[0]
      const last = group.at(-1)
      if (!first || !last) continue
      groups.push({
        time: first.time,
        open: first.open,
        high: Math.max(...group.map((item) => item.high)),
        low: Math.min(...group.map((item) => item.low)),
        close: last.close,
        volume: group.reduce((sum, item) => sum + item.volume, 0),
      })
    }
    return groups
  }, [candles, range])

  useEffect(() => {
    const container = containerRef.current
    if (!container || chartData.length === 0) return

    const css = getComputedStyle(document.documentElement)
    const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: token('--color-panel', '#101720') },
        textColor: token('--color-muted', '#8290a3'),
        fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: token('--color-border', '#253140') },
        horzLines: { color: token('--color-border', '#253140') },
      },
      rightPriceScale: { borderColor: token('--color-border', '#253140') },
      timeScale: { borderColor: token('--color-border', '#253140'), timeVisible: true, secondsVisible: false },
      crosshair: { mode: 0 },
    })
    const up = token('--color-positive', '#21c78a')
    const down = token('--color-negative', '#ff6577')
    const price = chart.addSeries(CandlestickSeries, {
      upColor: up,
      downColor: down,
      borderUpColor: up,
      borderDownColor: down,
      wickUpColor: up,
      wickDownColor: down,
      lastValueVisible: true,
    })
    const volume = chart.addSeries(HistogramSeries, {
      priceScaleId: 'volume',
      priceFormat: { type: 'volume' },
      lastValueVisible: false,
      priceLineVisible: false,
    })
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.78, bottom: 0 } })

    const baseDay = Date.UTC(2026, 0, 2, 9, 30)
    const candlesWithTime = chartData.map((candle, index) => ({
      ...candle,
      time: (baseDay / 1000 + index * 15 * 60) as UTCTimestamp,
    }))
    price.setData(candlesWithTime)
    volume.setData(candlesWithTime.map((candle) => ({
      time: candle.time,
      value: candle.volume,
      color: candle.close >= candle.open ? `${up}70` : `${down}70`,
    })))
    chart.timeScale().fitContent()

    return () => chart.remove()
  }, [chartData, theme])

  return (
    <section className={styles.card} aria-labelledby="chart-title">
      <div className={styles.header}>
        <div><p className={styles.eyebrow}>MARKET PERFORMANCE</p><h2 id="chart-title">{symbol} <span>OHLCV chart</span></h2></div>
        <div className={styles.controls}>
          <div className={styles.ranges} role="group" aria-label="Chart time range">
            {ranges.map((item) => <button type="button" key={item} onClick={() => setRange(item)} className={range === item ? styles.activeRange : ''} aria-pressed={range === item}>{item}</button>)}
          </div>
        </div>
      </div>
      <div className={styles.chartWrap} ref={containerRef} role="img" aria-label={`${symbol} interactive candlestick chart with synchronized volume bars. Use the mouse wheel to zoom and drag to pan.`} />
      <p className={styles.chartHint}>Scroll to zoom · Drag to pan · Hover for OHLC details</p>
    </section>
  )
}
