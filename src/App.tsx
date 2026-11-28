import { useEffect, useMemo, useRef, useState } from 'react'
import { QueryClient, QueryClientProvider, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Activity, ArrowLeftRight, ArrowUpRight, Bell, BriefcaseBusiness, ChevronDown, CircleHelp, LayoutDashboard, Menu, Moon, MoreHorizontal, Newspaper, Plus, Search, Settings2, Star, Sun, TrendingUp, Wallet, X } from 'lucide-react'
import { MarketChart } from './components/MarketChart'
import { Button } from './components/Button'
import { seedCandles, seedAssets, money, type Asset } from './data/market'
import { useFinanceStore, type Theme } from './store/useFinanceStore'
import styles from './App.module.css'

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 1000, refetchOnWindowFocus: false } } })
const todayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()
const percent = (value: number, basis: number) => basis ? `${(value / basis * 100).toFixed(2)}%` : '0.00%'
const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/portfolio', label: 'Portfolio', icon: BriefcaseBusiness },
  { to: '/watchlist', label: 'Watchlist', icon: Star },
  { to: '/news', label: 'Market news', icon: Newspaper },
]
const news = [
  { source: 'MARKET PULSE', time: '12 min ago', title: 'Tech stocks lead a broad market rally as investors weigh fresh earnings', tag: 'Markets' },
  { source: 'WALL STREET DAILY', time: '38 min ago', title: 'NVIDIA expands its AI roadmap with next-generation platform update', tag: 'Technology' },
  { source: 'FINANCE WIRE', time: '1 hr ago', title: 'Federal Reserve signals a data-dependent path for upcoming rate decisions', tag: 'Economy' },
]

function AppShell() {
  const { theme, setTheme, watchlist, toggleWatch, assets, applyTick, addPosition, removePosition } = useFinanceStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [dialog, setDialog] = useState<'position' | 'watch' | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const marketQuery = useQuery({ queryKey: ['market', 'assets'], queryFn: async () => seedAssets, initialData: seedAssets, refetchInterval: 5000 })
  const liveAssets = assets.length ? assets : marketQuery.data

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { const timer = window.setInterval(applyTick, 2200); return () => window.clearInterval(timer) }, [applyTick])

  const matchedAssets = useMemo(() => liveAssets.filter((asset) => `${asset.symbol} ${asset.name}`.toLowerCase().includes(search.toLowerCase())), [liveAssets, search])
  const portfolioValue = liveAssets.reduce((total, asset) => total + asset.price * asset.shares, 0)
  const costBasis = liveAssets.reduce((total, asset) => total + asset.averageCost * asset.shares, 0)
  const pnl = portfolioValue - costBasis
  const selectedSymbol = new URLSearchParams(location.search).get('symbol') ?? 'AAPL'
  const selectedAsset = liveAssets.find((asset) => asset.symbol === selectedSymbol) ?? liveAssets[0]
  const setSelected = (symbol: string) => navigate(`${location.pathname}?symbol=${symbol}`)
  const setNextTheme = () => setTheme(({ dark: 'light', light: 'contrast', contrast: 'dark' } as Record<Theme, Theme>)[theme])

  return (
    <div className={styles.appShell}>
      <aside className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ''}`}>
        <a className={styles.brand} href="/" aria-label="FinVision home"><span className={styles.brandIcon}><Activity size={19} strokeWidth={2.5} /></span><span>fin<span>vision</span></span></a>
        <div className={styles.workspace}><span className={styles.workspaceMark}>F</span><span><b>FinVision Pro</b><small>Personal workspace</small></span><ChevronDown size={15} /></div>
        <p className={styles.navLabel}>WORKSPACE</p>
        <nav className={styles.navigation} aria-label="Main navigation">{navItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navActive : ''}`}><Icon size={17} /><span>{label}</span>{label === 'Watchlist' && <small>{watchlist.length}</small>}</NavLink>)}</nav>
        <p className={styles.navLabel}>YOUR WATCHLIST <button className={styles.iconButtonSmall} aria-label="Add symbol to watchlist" onClick={() => navigate('/watchlist')}><Plus size={15} /></button></p>
        <div className={styles.sidebarWatch}>{liveAssets.filter((asset) => watchlist.includes(asset.symbol)).slice(0, 5).map((asset) => <button key={asset.symbol} onClick={() => { setSelected(asset.symbol); navigate(`/?symbol=${asset.symbol}`) }}><i style={{ background: asset.color }} /><span>{asset.symbol}</span><b className={asset.change >= 0 ? styles.positive : styles.negative}>{asset.changePercent >= 0 ? '+' : ''}{asset.changePercent.toFixed(2)}%</b></button>)}</div>
        <div className={styles.sidebarBottom}><button className={styles.navItem}><Settings2 size={17} /><span>Settings</span></button><div className={styles.profile}><div className={styles.avatar}>DS</div><span><b>Deepanshu Sharma</b><small>Investor account</small></span><MoreHorizontal size={17} /></div></div>
      </aside>
      {menuOpen && <button aria-label="Close navigation" className={styles.backdrop} onClick={() => setMenuOpen(false)} />}
      <div className={styles.mainColumn}>
        <div className={styles.ticker} aria-label="Live market prices"><span className={styles.liveDot} /> LIVE MARKET <span className={styles.tickerDivider} />{liveAssets.slice(0, 5).map((asset) => <span key={asset.symbol} className={styles.tickerItem}><b>{asset.symbol}</b> {money(asset.price)} <i className={asset.change >= 0 ? styles.positive : styles.negative}>{asset.change >= 0 ? '▲' : '▼'} {Math.abs(asset.changePercent).toFixed(2)}%</i></span>)}</div>
        <header className={styles.topbar}><button className={`${styles.iconButton} ${styles.mobileMenu}`} aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={19} /></button><div className={styles.breadcrumb}><span>Workspace</span><b>/</b>{navItems.find((item) => item.to === location.pathname)?.label ?? 'Overview'}</div><label className={styles.searchBox}><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search symbols or companies..." aria-label="Search market assets" /><kbd>⌘ K</kbd>{search && <div className={styles.searchResults}>{matchedAssets.length ? matchedAssets.map((asset) => <button key={asset.symbol} onClick={() => { setSelected(asset.symbol); navigate(`/?symbol=${asset.symbol}`); setSearch('') }}><b>{asset.symbol}</b><span>{asset.name}</span><small>{money(asset.price)}</small></button>) : <p>No matching assets</p>}</div>}</label><button className={styles.iconButton} aria-label={`Change theme, current ${theme}`} onClick={setNextTheme}>{theme === 'light' ? <Sun size={17} /> : <Moon size={17} />}</button><button className={styles.iconButton} aria-label="Notifications"><Bell size={17} /><i className={styles.notificationDot} /></button><button className={styles.helpButton} aria-label="Help"><CircleHelp size={17} /></button></header>
        <main className={styles.pageContent}>
          <Routes>
            <Route path="/" element={<Overview assets={liveAssets} selectedAsset={selectedAsset} selectedSymbol={selectedSymbol} setSelected={setSelected} watchlist={watchlist} toggleWatch={toggleWatch} portfolioValue={portfolioValue} pnl={pnl} openPosition={() => setDialog('position')} openWatch={() => setDialog('watch')} />} />
            <Route path="/portfolio" element={<Portfolio assets={liveAssets} portfolioValue={portfolioValue} pnl={pnl} openPosition={() => setDialog('position')} removePosition={removePosition} />} />
            <Route path="/watchlist" element={<Watchlist assets={liveAssets} watchlist={watchlist} toggleWatch={toggleWatch} setSelected={setSelected} openWatch={() => setDialog('watch')} />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="*" element={<Overview assets={liveAssets} selectedAsset={selectedAsset} selectedSymbol={selectedSymbol} setSelected={setSelected} watchlist={watchlist} toggleWatch={toggleWatch} portfolioValue={portfolioValue} pnl={pnl} openPosition={() => setDialog('position')} openWatch={() => setDialog('watch')} />} />
          </Routes>
          {dialog && <AssetDialog mode={dialog} assets={liveAssets} watchlist={watchlist} onClose={() => setDialog(null)} onPosition={(symbol, shares, cost) => { addPosition(symbol, shares, cost); setDialog(null) }} onWatch={(symbol) => { toggleWatch(symbol); setDialog(null) }} />}
          <footer className={styles.footer}><span>FinVision Markets <b>•</b> Data simulated for demonstration</span><span>Market open <i className={styles.liveDot} /> <b>09:30 - 16:00 ET</b></span></footer>
        </main>
      </div>
    </div>
  )
}

type OverviewProps = { assets: Asset[]; selectedAsset: Asset; selectedSymbol: string; setSelected: (symbol: string) => void; watchlist: string[]; toggleWatch: (symbol: string) => void; portfolioValue: number; pnl: number; openPosition: () => void; openWatch: () => void }
function Overview({ assets, selectedAsset, selectedSymbol, setSelected, watchlist, toggleWatch, portfolioValue, pnl, openPosition, openWatch }: OverviewProps) {
  const chartData = useMemo(() => seedCandles.map((candle) => ({ ...candle, close: candle.close * (selectedAsset.price / 189.84), open: candle.open * (selectedAsset.price / 189.84) })), [selectedAsset.price])
  return <>
    <section className={styles.pageHeading}><div><p className={styles.eyebrow}>{todayLabel} <span>•</span> MARKET OPEN</p><h1>Good morning, Deepanshu <span>✦</span></h1><p className={styles.subtitle}>Here’s what’s happening with your portfolio today.</p></div><button className={styles.primaryButton} onClick={openPosition}><ArrowLeftRight size={16} /> Trade</button></section>
    <section className={styles.statGrid} aria-label="Portfolio summary"><StatCard icon={<Wallet size={17} />} label="Total portfolio value" value={money(portfolioValue)} change={`${pnl >= 0 ? '+' : ''}${money(pnl)} (${percent(pnl, portfolioValue - pnl)})`} positive={pnl >= 0} /><StatCard icon={<TrendingUp size={17} />} label="Today's return" value="+$1,284.60" change="+1.42%" positive /><StatCard icon={<BriefcaseBusiness size={17} />} label="Invested assets" value={`${assets.reduce((count, asset) => count + (asset.shares > 0 ? 1 : 0), 0)} positions`} change="Across 5 companies" /><StatCard icon={<Activity size={17} />} label="Buying power" value="$12,480.00" change="Available to invest" /></section>
    <section className={styles.marketOverview}><div className={styles.sectionHeader}><div><h2>Market overview</h2><p>Track your favorite assets in real time</p></div><label className={styles.selectWrap}><select value={selectedSymbol} onChange={(event) => setSelected(event.target.value)} aria-label="Select chart symbol">{assets.map((asset) => <option value={asset.symbol} key={asset.symbol}>{asset.symbol} · {asset.name}</option>)}</select><ChevronDown size={14} /></label></div>
      <div className={styles.marketGrid}><div className={styles.chartColumn}><div className={styles.quoteRow}><div className={styles.companyMark} style={{ color: selectedAsset.color }}>{selectedAsset.symbol.slice(0, 1)}</div><div><div className={styles.quoteName}>{selectedAsset.name} <span>{selectedAsset.symbol}</span></div><div className={styles.quotePrice}>{money(selectedAsset.price)} <span className={selectedAsset.change >= 0 ? styles.positive : styles.negative}>{selectedAsset.change >= 0 ? '+' : ''}{money(selectedAsset.change)} ({selectedAsset.changePercent.toFixed(2)}%)</span></div></div><button className={`${styles.iconButton} ${watchlist.includes(selectedAsset.symbol) ? styles.starred : ''}`} aria-label={watchlist.includes(selectedAsset.symbol) ? 'Remove from watchlist' : 'Add to watchlist'} onClick={() => toggleWatch(selectedAsset.symbol)}><Star size={17} fill={watchlist.includes(selectedAsset.symbol) ? 'currentColor' : 'none'} /></button></div><MarketChart candles={chartData} symbol={selectedAsset.symbol} /></div>
        <div className={styles.watchPanel}><div className={styles.panelTitle}><div><h3>Watchlist</h3><p>Your tracked assets</p></div><NavLink to="/watchlist">View all <ArrowUpRight size={13} /></NavLink></div><div className={styles.assetList}>{assets.filter((asset) => watchlist.includes(asset.symbol)).slice(0, 4).map((asset) => <AssetRow key={asset.symbol} asset={asset} selected={selectedSymbol === asset.symbol} onClick={() => setSelected(asset.symbol)} />)}</div><button className={styles.addAsset} onClick={openWatch}><Plus size={15} /> Add symbol</button><div className={styles.allocation}><div className={styles.panelTitle}><div><h3>Allocation</h3><p>By position value</p></div><MoreHorizontal size={17} /></div><Allocation assets={assets} /></div></div>
      </div>
    </section>
    <section className={styles.bottomGrid}><div className={styles.card}><div className={styles.panelTitle}><div><h3>Portfolio positions</h3><p>Your current holdings and daily performance</p></div><NavLink to="/portfolio">View portfolio <ArrowUpRight size={13} /></NavLink></div><PositionsTable assets={assets.slice(0, 4)} /></div><div className={styles.card}><div className={styles.panelTitle}><div><h3>Market news</h3><p>Latest stories for your portfolio</p></div><NavLink to="/news">All news <ArrowUpRight size={13} /></NavLink></div><div className={styles.newsList}>{news.slice(0, 2).map((item) => <article key={item.title}><div><span>{item.source}</span><small>{item.time}</small></div><h4>{item.title}</h4><em>{item.tag}</em></article>)}</div></div></section>
  </>
}
function StatCard({ icon, label, value, change, positive }: { icon: React.ReactNode; label: string; value: string; change: string; positive?: boolean }) { return <article className={styles.statCard}><div className={styles.statTop}><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small className={positive ? styles.positive : ''}>{positive && <ArrowUpRight size={13} />}{change}</small></article> }
function AssetRow({ asset, selected, onClick }: { asset: Asset; selected: boolean; onClick: () => void }) { return <button className={`${styles.assetRow} ${selected ? styles.assetSelected : ''}`} onClick={onClick}><span className={styles.assetLogo} style={{ color: asset.color }}>{asset.symbol[0]}</span><span className={styles.assetInfo}><b>{asset.symbol}</b><small>{asset.name}</small></span><span className={styles.assetPrice}><b>{money(asset.price)}</b><small className={asset.change >= 0 ? styles.positive : styles.negative}>{asset.changePercent >= 0 ? '+' : ''}{asset.changePercent.toFixed(2)}%</small></span></button> }
function PositionsTable({ assets, onRemove }: { assets: Asset[]; onRemove?: (symbol: string) => void }) { const rows = assets.filter((asset) => asset.shares > 0); return <div className={styles.tableScroll}><table className={styles.positionsTable}><thead><tr><th>Asset</th><th>Shares</th><th>Avg. cost</th><th>Market value</th><th>Return</th>{onRemove && <th>Action</th>}</tr></thead><tbody>{rows.map((asset) => { const returnValue = (asset.price - asset.averageCost) * asset.shares; return <tr key={asset.symbol}><td><span className={styles.tableAsset}><i style={{ color: asset.color }}>{asset.symbol[0]}</i><span><b>{asset.symbol}</b><small>{asset.name}</small></span></span></td><td>{asset.shares}</td><td>{money(asset.averageCost)}</td><td>{money(asset.price * asset.shares)}</td><td className={returnValue >= 0 ? styles.positive : styles.negative}>{returnValue >= 0 ? '+' : ''}{money(returnValue)}</td>{onRemove && <td><button className={styles.rowAction} onClick={() => onRemove(asset.symbol)} aria-label={`Remove ${asset.symbol} position`}>Remove</button></td>}</tr> })}</tbody></table>{rows.length === 0 && <p className={styles.emptyState}>No portfolio positions yet. Add your first asset to get started.</p>}</div> }
function Allocation({ assets }: { assets: Asset[] }) { const data = assets.filter((asset) => asset.shares > 0).map((asset) => ({ name: asset.symbol, value: asset.price * asset.shares, color: asset.color })); const total = data.reduce((sum, row) => sum + row.value, 0); const stops = data.reduce<{ cursor: number; colors: string[] }>((result, item) => { const end = result.cursor + (total ? item.value / total * 100 : 0); return { cursor: end, colors: [...result.colors, `${item.color} ${result.cursor}% ${end}%`] } }, { cursor: 0, colors: [] }).colors; return <div className={styles.allocationBody}><div className={styles.donut} style={{ background: `conic-gradient(${stops.length ? stops.join(', ') : 'var(--color-border) 0% 100%'})` }}><div><b>{total ? '100%' : '0%'}</b><small>Invested</small></div></div><div className={styles.legend}>{data.slice(0, 4).map((item) => <div key={item.name}><i style={{ background: item.color }} /><span>{item.name}</span><b>{(item.value / (total || 1) * 100).toFixed(0)}%</b></div>)}</div></div> }
function Portfolio({ assets, portfolioValue, pnl, openPosition, removePosition }: { assets: Asset[]; portfolioValue: number; pnl: number; openPosition: () => void; removePosition: (symbol: string) => void }) { return <><section className={styles.pageHeading}><div><p className={styles.eyebrow}>YOUR INVESTMENTS</p><h1>Portfolio</h1><p className={styles.subtitle}>A complete view of your investment performance.</p></div><button className={styles.primaryButton} onClick={openPosition}><Plus size={16} /> Add position</button></section><div className={styles.statGrid}><StatCard icon={<Wallet size={17} />} label="Portfolio value" value={money(portfolioValue)} change="Current market value" /><StatCard icon={<TrendingUp size={17} />} label="Total return" value={`${pnl >= 0 ? '+' : ''}${money(pnl)}`} change={`${percent(pnl, portfolioValue - pnl)} all time`} positive={pnl >= 0} /></div><section className={`${styles.card} ${styles.pageCard}`}><div className={styles.panelTitle}><div><h3>All positions</h3><p>Live market prices update automatically</p></div><button className={styles.secondaryButton} onClick={() => downloadCsv(assets)}>Export CSV</button></div><PositionsTable assets={assets} onRemove={removePosition} /><div className={styles.portfolioAllocation}><div><h3>Portfolio allocation</h3><p>Position values update with the market ticker.</p></div><Allocation assets={assets} /></div></section></> }
function Watchlist({ assets, watchlist, toggleWatch, setSelected, openWatch }: { assets: Asset[]; watchlist: string[]; toggleWatch: (symbol: string) => void; setSelected: (symbol: string) => void; openWatch: () => void }) { const watched = assets.filter((asset) => watchlist.includes(asset.symbol)); return <><section className={styles.pageHeading}><div><p className={styles.eyebrow}>PERSONAL TRACKER</p><h1>Watchlist</h1><p className={styles.subtitle}>Keep an eye on the assets you care about.</p></div><button className={styles.primaryButton} onClick={openWatch}><Plus size={16} /> Add symbol</button></section><section className={`${styles.card} ${styles.pageCard}`}><div className={styles.panelTitle}><div><h3>Tracked assets <span className={styles.countBadge}>{watched.length}</span></h3><p>Live prices and daily changes</p></div></div><div className={styles.watchlistGrid}>{watched.map((asset) => <div className={styles.watchCard} key={asset.symbol}><AssetRow asset={asset} selected={false} onClick={() => setSelected(asset.symbol)} /><div className={styles.watchCardFooter}><span>Volume <b>{asset.volume}</b></span><button aria-label={`Remove ${asset.symbol} from watchlist`} onClick={() => toggleWatch(asset.symbol)}><X size={15} /> Remove</button></div></div>)}</div>{watched.length === 0 && <p className={styles.emptyState}>Your watchlist is empty. Add a symbol to start tracking it.</p>}</section></> }
function AssetDialog({ mode, assets, watchlist, onClose, onPosition, onWatch }: { mode: 'position' | 'watch'; assets: Asset[]; watchlist: string[]; onClose: () => void; onPosition: (symbol: string, shares: number, cost: number) => void; onWatch: (symbol: string) => void }) {
  const dialogRef = useRef<HTMLElement>(null)
  const [symbol, setSymbol] = useState(mode === 'watch' ? assets.find((asset) => !watchlist.includes(asset.symbol))?.symbol ?? '' : assets.find((asset) => asset.shares > 0)?.symbol ?? assets[0]?.symbol ?? '')
  const selected = assets.find((asset) => asset.symbol === symbol)
  const [shares, setShares] = useState('1')
  const [cost, setCost] = useState(selected?.price.toFixed(2) ?? '')
  const available = mode === 'watch' ? assets.filter((asset) => !watchlist.includes(asset.symbol)) : assets
  useEffect(() => { dialogRef.current?.querySelector<HTMLElement>('select, input, button')?.focus() }, [])
  const trapFocus = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') { onClose(); return }
    if (event.key !== 'Tab' || !dialogRef.current) return
    const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled)')]
    const first = focusable[0]
    const last = focusable.at(-1)
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
  }
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!symbol) return
    if (mode === 'watch') onWatch(symbol)
    else if (Number(shares) > 0 && Number(cost) > 0) onPosition(symbol, Number(shares), Number(cost))
  }
  return <div className={styles.dialogBackdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section ref={dialogRef} onKeyDown={trapFocus} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="asset-dialog-title"><div className={styles.dialogHeader}><div><p className={styles.eyebrow}>{mode === 'position' ? 'PORTFOLIO' : 'PERSONAL TRACKER'}</p><h2 id="asset-dialog-title">{mode === 'position' ? 'Add position' : 'Add to watchlist'}</h2></div><button className={styles.iconButton} onClick={onClose} aria-label="Close dialog"><X size={17} /></button></div>{available.length === 0 ? <><p className={styles.dialogMessage}>Every available market symbol is already in your watchlist.</p><button className={styles.secondaryButton} onClick={onClose}>Done</button></> : <form onSubmit={submit} className={styles.dialogForm}><label>Market symbol<select value={symbol} onChange={(event) => { setSymbol(event.target.value); const asset = assets.find((item) => item.symbol === event.target.value); if (asset) setCost(asset.price.toFixed(2)) }} required>{available.map((asset) => <option value={asset.symbol} key={asset.symbol}>{asset.symbol} · {asset.name}</option>)}</select></label>{mode === 'position' && <><label>Shares<input type="number" min="0.01" max="1000000" step="0.01" value={shares} onChange={(event) => setShares(event.target.value)} required /></label><label>Average cost per share<input type="number" min="0.01" max="10000000" step="0.01" value={cost} onChange={(event) => setCost(event.target.value)} required /></label><p className={styles.dialogMessage}>This demo updates your local portfolio only; no trade is sent.</p></>}<div className={styles.dialogActions}><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">{mode === 'position' ? 'Save position' : 'Add symbol'}</Button></div></form>}</section></div>
}
function downloadCsv(assets: Asset[]) { const rows = [['Symbol', 'Company', 'Shares', 'Average cost', 'Price', 'Market value', 'Return'], ...assets.filter((asset) => asset.shares > 0).map((asset) => [asset.symbol, asset.name, String(asset.shares), asset.averageCost.toFixed(2), asset.price.toFixed(2), (asset.price * asset.shares).toFixed(2), ((asset.price - asset.averageCost) * asset.shares).toFixed(2)])]; const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'finvision-portfolio.csv'; document.body.append(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000) }
function NewsPage() {
  const query = useInfiniteQuery({
    queryKey: ['market-news'],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      await new Promise((resolve) => window.setTimeout(resolve, 300))
      return { page: pageParam, items: news.map((item, index) => ({ ...item, id: `${pageParam}-${index}`, time: pageParam === 0 ? item.time : `${pageParam + index + 1} hr ago`, title: pageParam === 0 ? item.title : [`Markets digest: ${item.title}`, `Investor briefing: ${item.title}`, `Closing bell: ${item.title}`][index] })) }
    },
    getNextPageParam: (lastPage) => lastPage.page < 2 ? lastPage.page + 1 : undefined,
  })
  const stories = query.data?.pages.flatMap((page) => page.items) ?? []
  return <><section className={styles.pageHeading}><div><p className={styles.eyebrow}>THE LATEST</p><h1>Market news</h1><p className={styles.subtitle}>Stories and updates moving the markets.</p></div></section><section className={`${styles.card} ${styles.pageCard}`}><div className={styles.newsListFull}>{query.isPending && <p className={styles.emptyState}>Loading market stories…</p>}{query.isError && <p className={styles.emptyState}>Market news is temporarily unavailable. Please try again.</p>}{stories.map((item, index) => <article key={item.id}><div className={styles.newsMeta}><span>{item.source}</span><small>{item.time}</small><em>{item.tag}</em></div><h3>{item.title}</h3><p>{index % 3 === 0 ? 'Major technology names are outperforming the broader index as traders react to a steady flow of corporate earnings and sector updates.' : index % 3 === 1 ? 'The company outlined new infrastructure and software capabilities aimed at accelerating enterprise adoption throughout the coming year.' : 'Policy makers emphasized that future decisions will continue to depend on incoming inflation and employment data.'}</p><a href="https://www.reuters.com/markets/" target="_blank" rel="noreferrer">Read market coverage <ArrowUpRight size={14} /></a></article>)}</div>{query.isError && <button className={styles.secondaryButton} onClick={() => void query.refetch()}>Retry loading news</button>}{query.hasNextPage && <button className={styles.secondaryButton} onClick={() => void query.fetchNextPage()} disabled={query.isFetchingNextPage}>{query.isFetchingNextPage ? 'Loading more…' : 'Load more stories'}</button>}{!query.hasNextPage && stories.length > 0 && <p className={styles.emptyState}>You’re all caught up.</p>}</section></>
}

export default function App() { return <QueryClientProvider client={queryClient}><AppShell /></QueryClientProvider> }
