# FinVision architecture

```mermaid
flowchart LR
  Browser[Browser] --> App[App shell: navigation, theme, ticker]
  App --> Router[React Router]
  Router --> Overview[Overview route]
  Router --> Portfolio[Portfolio route]
  Router --> Watchlist[Watchlist route]
  Router --> News[News route]
  Overview --> MarketChart[Lightweight Charts OHLCV + volume]
  Portfolio --> Calculations[Typed portfolio math and CSV]
  App --> Query[TanStack Query: simulated market/news queries]
  App --> Zustand[Zustand store: theme, watchlist, holdings]
  Zustand --> LocalStorage[Persisted browser state]
  Overview --> Tokens[CSS Modules + central CSS tokens]
  Portfolio --> Tokens
  Watchlist --> Tokens
  News --> Tokens
```

## Data flow

1. Market fixtures in `src/data/market.ts` seed the persisted Zustand state and TanStack Query's mock market query.
2. A timed store action applies small deterministic oscillations to prices; overview, portfolio, watchlist, and chart read the same state.
3. The selected chart symbol is stored in the URL query string so links can reopen the same instrument.
4. Portfolio actions update Zustand; computed market value, cost basis, P&L, allocation, and CSV output derive from the typed asset records.
5. News is a paginated mock TanStack Query and exposes loading, retryable error, and exhausted-list UI states.
6. The shell writes the selected theme to the root `data-theme`; CSS custom properties define the visual tokens consumed by CSS Modules.
