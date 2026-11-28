import { useMemo, useState, type MouseEvent } from 'react'
import type { Candle } from '../data/market'
import styles from './MarketChart.module.css'

type Props = { candles: Candle[]; symbol: string }
const ranges = ['1D', '1W', '1M', '3M', '1Y'] as const
const width = 760
const height = 270
const left = 8
const right = 54
const top = 32
const plotBottom = 206
const volumeBottom = 254

type Point = Candle & { volume: number }
export function MarketChart({ candles, symbol }: Props) {
  const [range, setRange] = useState<(typeof ranges)[number]>('1D')
  const [zoom, setZoom] = useState(1)
  const [hovered, setHovered] = useState<number | null>(null)
  const [dragStart, setDragStart] = useState<number | null>(null)
  const [offset, setOffset] = useState(0)

  const data = useMemo<Point[]>(() => {
    const size = range === '1D' ? 1 : range === '1W' ? 2 : range === '1M' ? 4 : range === '3M' ? 8 : 12
    const grouped: Point[] = []
    for (let index = 0; index < candles.length; index += size) {
      const group = candles.slice(index, index + size)
      const first = group[0]
      const last = group[group.length - 1]
      if (!first || !last) continue
      grouped.push({ time: range === '1D' ? first.time : `${range} ${grouped.length + 1}`, open: first.open, close: last.close, high: Math.max(...group.map((item) => item.high)), low: Math.min(...group.map((item) => item.low)), volume: group.reduce((total, item) => total + item.volume, 0) })
    }
    return grouped
  }, [candles, range])

  const visibleCount = Math.max(5, Math.ceil(data.length / zoom))
  const safeOffset = Math.min(offset, Math.max(0, data.length - visibleCount))
  const visible = data.slice(safeOffset, safeOffset + visibleCount)
  const high = Math.max(...visible.map((item) => item.high))
  const low = Math.min(...visible.map((item) => item.low))
  const padding = (high - low || 1) * 0.12
  const minPrice = low - padding
  const maxPrice = high + padding
  const maxVolume = Math.max(...visible.map((item) => item.volume))
  const step = (width - left - right) / visible.length
  const yForPrice = (price: number) => top + (maxPrice - price) / (maxPrice - minPrice) * (plotBottom - top)
  const isUp = visible.at(-1)?.close !== undefined && visible[0]?.open !== undefined && (visible.at(-1)?.close ?? 0) >= (visible[0]?.open ?? 0)
  const tone = isUp ? 'var(--color-positive)' : 'var(--color-negative)'
  const current = hovered === null ? visible.at(-1) : visible[hovered]
  const handleMove = (event: MouseEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const localX = (event.clientX - bounds.left) / bounds.width * width
    setHovered(Math.max(0, Math.min(visible.length - 1, Math.floor((localX - left) / step))))
  }
  const handleWheel = (event: React.WheelEvent<SVGSVGElement>) => {
    event.preventDefault()
    setZoom((value) => Math.max(1, Math.min(4, value + (event.deltaY < 0 ? 0.5 : -0.5))))
  }
  const handleDragStart = (event: MouseEvent<SVGSVGElement>) => setDragStart(event.clientX)
  const handleDragEnd = (event: MouseEvent<SVGSVGElement>) => {
    if (dragStart === null) return
    const movement = event.clientX - dragStart
    const shift = Math.round(Math.abs(movement) / Math.max(1, event.currentTarget.clientWidth / visibleCount))
    setOffset((value) => Math.max(0, Math.min(Math.max(0, data.length - visibleCount), value + (movement > 0 ? shift : -shift))))
    setDragStart(null)
  }
  const changeZoom = (amount: number) => setZoom((value) => Math.max(1, Math.min(4, value + amount)))

  return (
    <section className={styles.card} aria-labelledby="chart-title">
      <div className={styles.header}>
        <div><p className={styles.eyebrow}>MARKET PERFORMANCE</p><h2 id="chart-title">{symbol} <span>OHLCV chart</span></h2></div>
        <div className={styles.controls}>
          <div className={styles.ranges} aria-label="Chart time range">{ranges.map((item) => <button type="button" key={item} onClick={() => { setRange(item); setOffset(0); setHovered(null) }} className={range === item ? styles.activeRange : ''} aria-pressed={range === item}>{item}</button>)}</div>
          <div className={styles.zoomControls}><button type="button" onClick={() => changeZoom(-0.5)} aria-label="Zoom out" disabled={zoom <= 1}>−</button><span>{zoom.toFixed(1)}×</span><button type="button" onClick={() => changeZoom(0.5)} aria-label="Zoom in" disabled={zoom >= 4}>+</button></div>
        </div>
      </div>
      <div className={styles.chartWrap}>
        <div className={styles.chartLegend}><span><i style={{ background: tone }} /> Candles</span><span>Volume <b>▂ ▄ ▆ ▃ ▅</b></span><span className={styles.dragHint}>Scroll to zoom · Drag to pan</span></div>
        <svg className={styles.svgChart} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${symbol} candlestick and volume chart. Scroll to zoom and drag to pan.`} onMouseMove={handleMove} onMouseLeave={() => setHovered(null)} onWheel={handleWheel} onMouseDown={handleDragStart} onMouseUp={handleDragEnd}>
          {[0, 1, 2, 3].map((line) => { const y = top + (plotBottom - top) * line / 3; const price = maxPrice - (maxPrice - minPrice) * line / 3; return <g key={line}><line x1={left} x2={width - right} y1={y} y2={y} className={styles.gridLine} /><text x={width - right + 8} y={y + 4} className={styles.axisLabel}>{price.toFixed(2)}</text></g> })}
          <line x1={left} x2={width - right} y1={volumeBottom + 3} y2={volumeBottom + 3} className={styles.gridLine} />
          {visible.map((candle, index) => {
            const x = left + step * index + step / 2
            const candleUp = candle.close >= candle.open
            const color = candleUp ? 'var(--color-positive)' : 'var(--color-negative)'
            const yOpen = yForPrice(candle.open)
            const yClose = yForPrice(candle.close)
            const candleWidth = Math.max(3, Math.min(11, step * 0.52))
            const volumeHeight = candle.volume / maxVolume * 37
            return <g key={`${candle.time}-${index}`}><line x1={x} x2={x} y1={yForPrice(candle.high)} y2={yForPrice(candle.low)} stroke={color} strokeWidth="1.3" /><rect x={x - candleWidth / 2} y={Math.min(yOpen, yClose)} width={candleWidth} height={Math.max(2, Math.abs(yClose - yOpen))} fill={color} rx="1" /><rect x={x - candleWidth / 2} y={volumeBottom - volumeHeight} width={candleWidth} height={volumeHeight} fill={color} opacity=".45" rx="1" /><text x={x} y={height - 2} textAnchor="middle" className={styles.axisLabel}>{candle.time}</text></g>
          })}
          {hovered !== null && current && <g><line x1={left + step * hovered + step / 2} x2={left + step * hovered + step / 2} y1={top} y2={volumeBottom} className={styles.crosshair} /><rect x="16" y="35" width="230" height="25" rx="5" className={styles.tooltipBg} /><text x="25" y="52" className={styles.tooltipText}>O {current.open.toFixed(2)} · H {current.high.toFixed(2)} · L {current.low.toFixed(2)} · C {current.close.toFixed(2)}</text></g>}
        </svg>
      </div>
      <div className={styles.footer}><span>Open <b>${(current?.open ?? 0).toFixed(2)}</b></span><span>High <b className={styles.up}>${(current?.high ?? 0).toFixed(2)}</b></span><span>Low <b className={styles.down}>${(current?.low ?? 0).toFixed(2)}</b></span><span>Volume <b>{current?.volume ?? 0}K</b></span></div>
    </section>
  )
}
