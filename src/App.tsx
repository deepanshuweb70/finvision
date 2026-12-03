import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Activity, Bell, BriefcaseBusiness, ChevronDown, CircleHelp, LayoutDashboard, Menu, Moon, MoreHorizontal, Newspaper, Plus, Search, Settings2, Star, Sun, X } from 'lucide-react'
import { Button } from './components/Button'
import { seedAssets, money, type Asset } from './data/market'
import { summarizePortfolio } from './data/portfolio'
import { useFinanceStore, type Theme } from './store/useFinanceStore'
import styles from './App.module.css'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import { PageSkeleton } from './components/PageSkeleton'

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 1000, refetchOnWindowFocus: false } } })
const MarketPages = lazy(() => import('./pages/MarketPages').then((module) => ({ default: module.MarketPages })))

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/portfolio', label: 'Portfolio', icon: BriefcaseBusiness },
  { to: '/watchlist', label: 'Watchlist', icon: Star },
  { to: '/news', label: 'Market news', icon: Newspaper },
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
  const portfolio = summarizePortfolio(liveAssets)
  const portfolioValue = portfolio.marketValue
  const pnl = portfolio.profitLoss
  const selectedSymbol = new URLSearchParams(location.search).get('symbol') ?? 'AAPL'
  const selectedAsset = liveAssets.find((asset) => asset.symbol === selectedSymbol) ?? liveAssets[0]
  const setSelected = (symbol: string) => navigate(`${location.pathname}?symbol=${symbol}`)
  const setNextTheme = () => setTheme(({ dark: 'light', light: 'contrast', contrast: 'dark' } as Record<Theme, Theme>)[theme])

  return (
    <div className={styles.appShell}>
      <a className="skip-link" href="#main-content">Skip to main content</a>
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
        <main id="main-content" tabIndex={-1} className={styles.pageContent}>
          <Routes>
            <Route path="/" element={<Suspense fallback={<PageSkeleton />}><MarketPages page="overview" assets={liveAssets} selectedAsset={selectedAsset} selectedSymbol={selectedSymbol} setSelected={setSelected} watchlist={watchlist} toggleWatch={toggleWatch} portfolioValue={portfolioValue} pnl={pnl} openPosition={() => setDialog('position')} openWatch={() => setDialog('watch')} /></Suspense>} />
            <Route path="/portfolio" element={<Suspense fallback={<PageSkeleton />}><MarketPages page="portfolio" assets={liveAssets} portfolioValue={portfolioValue} pnl={pnl} openPosition={() => setDialog('position')} removePosition={removePosition} /></Suspense>} />
            <Route path="/watchlist" element={<Suspense fallback={<PageSkeleton />}><MarketPages page="watchlist" assets={liveAssets} watchlist={watchlist} toggleWatch={toggleWatch} setSelected={setSelected} openWatch={() => setDialog('watch')} /></Suspense>} />
            <Route path="/news" element={<Suspense fallback={<PageSkeleton />}><MarketPages page="news" /></Suspense>} />
            <Route path="*" element={<Suspense fallback={<p role="status">Loading dashboard…</p>}><MarketPages page="overview" assets={liveAssets} selectedAsset={selectedAsset} selectedSymbol={selectedSymbol} setSelected={setSelected} watchlist={watchlist} toggleWatch={toggleWatch} portfolioValue={portfolioValue} pnl={pnl} openPosition={() => setDialog('position')} openWatch={() => setDialog('watch')} /></Suspense>} />
          </Routes>
          {dialog && <AssetDialog mode={dialog} assets={liveAssets} watchlist={watchlist} onClose={() => setDialog(null)} onPosition={(symbol, shares, cost) => { addPosition(symbol, shares, cost); setDialog(null) }} onWatch={(symbol) => { toggleWatch(symbol); setDialog(null) }} />}
          <footer className={styles.footer}><span>FinVision Markets <b>•</b> Data simulated for demonstration</span><span>Market open <i className={styles.liveDot} /> <b>09:30 - 16:00 ET</b></span></footer>
        </main>
      </div>
    </div>
  )
}

const assetFormSchema = z.object({
  symbol: z.string().min(1, 'Choose a market symbol.'),
  shares: z.coerce.number().positive('Shares must be greater than zero.').max(1_000_000, 'Shares must be 1,000,000 or less.'),
  cost: z.coerce.number().positive('Average cost must be greater than zero.').max(10_000_000, 'Average cost is too high.'),
})
type AssetFormValues = z.infer<typeof assetFormSchema>

function AssetDialog({ mode, assets, watchlist, onClose, onPosition, onWatch }: { mode: 'position' | 'watch'; assets: Asset[]; watchlist: string[]; onClose: () => void; onPosition: (symbol: string, shares: number, cost: number) => void; onWatch: (symbol: string) => void }) {
  const dialogRef = useRef<HTMLElement>(null)
  const available = mode === 'watch' ? assets.filter((asset) => !watchlist.includes(asset.symbol)) : assets
  const initialSymbol = mode === 'watch' ? available[0]?.symbol ?? '' : assets.find((asset) => asset.shares > 0)?.symbol ?? assets[0]?.symbol ?? ''
  const initialAsset = assets.find((asset) => asset.symbol === initialSymbol)
  const { register, setValue, handleSubmit, formState: { errors } } = useForm<z.input<typeof assetFormSchema>, unknown, AssetFormValues>({
    resolver: zodResolver(assetFormSchema),
    defaultValues: { symbol: initialSymbol, shares: 1, cost: initialAsset?.price ?? 1 },
  })
  useEffect(() => { const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null; dialogRef.current?.querySelector<HTMLElement>('select, input, button')?.focus(); return () => { previouslyFocused?.focus() } }, [])
  const trapFocus = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') { onClose(); return }
    if (event.key !== 'Tab' || !dialogRef.current) return
    const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled)')]
    const first = focusable[0]
    const last = focusable.at(-1)
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
  }
  const submit = handleSubmit((values) => {
    if (mode === 'watch') onWatch(values.symbol)
    else onPosition(values.symbol, values.shares, values.cost)
  })
  const symbolField = register('symbol')
  return <div className={styles.dialogBackdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section ref={dialogRef} onKeyDown={trapFocus} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="asset-dialog-title"><div className={styles.dialogHeader}><div><p className={styles.eyebrow}>{mode === 'position' ? 'PORTFOLIO' : 'PERSONAL TRACKER'}</p><h2 id="asset-dialog-title">{mode === 'position' ? 'Add position' : 'Add to watchlist'}</h2></div><button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close dialog"><X size={17} /></button></div>{available.length === 0 ? <><p className={styles.dialogMessage}>Every available market symbol is already in your watchlist.</p><button className={styles.secondaryButton} onClick={onClose}>Done</button></> : <form onSubmit={submit} className={styles.dialogForm} noValidate><label>Market symbol<select {...symbolField} onChange={(event) => { void symbolField.onChange(event); const asset = assets.find((item) => item.symbol === event.target.value); if (asset) setValue('cost', asset.price, { shouldValidate: true }) }} aria-invalid={Boolean(errors.symbol)} aria-describedby={errors.symbol ? 'symbol-error' : undefined}>{available.map((asset) => <option value={asset.symbol} key={asset.symbol}>{asset.symbol} · {asset.name}</option>)}</select></label>{errors.symbol && <span className={styles.dialogMessage} id="symbol-error" role="alert">{errors.symbol.message}</span>}{mode === 'position' && <><label>Shares<input type="number" min="0.01" max="1000000" step="0.01" {...register('shares')} aria-invalid={Boolean(errors.shares)} aria-describedby={errors.shares ? 'shares-error' : undefined} /></label>{errors.shares && <span className={styles.dialogMessage} id="shares-error" role="alert">{errors.shares.message}</span>}<label>Average cost per share<input type="number" min="0.01" max="10000000" step="0.01" {...register('cost')} aria-invalid={Boolean(errors.cost)} aria-describedby={errors.cost ? 'cost-error' : undefined} /></label>{errors.cost && <span className={styles.dialogMessage} id="cost-error" role="alert">{errors.cost.message}</span>}<p className={styles.dialogMessage}>This demo updates your local portfolio only; no trade is sent.</p></>}<div className={styles.dialogActions}><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">{mode === 'position' ? 'Save position' : 'Add symbol'}</Button></div></form>}</section></div>
}
export default function App() { return <AppErrorBoundary><QueryClientProvider client={queryClient}><AppShell /></QueryClientProvider></AppErrorBoundary> }
