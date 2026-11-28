# FinVision

A responsive trading and portfolio dashboard prototype. Market prices, news, and trading actions are simulated locally; the app does not connect to a brokerage or a real market data provider.

## Run locally

```bash
npm install
npm run dev
```

Create a production bundle with `npm run build` and preview it with `npm run preview`. `npm run lint` runs Oxlint. Start the component catalog with `npm run storybook` or create its static build with `npm run build-storybook`.

## Current features

- Overview with simulated live price updates, portfolio totals, allocation, positions, and market headlines.
- Interactive OHLCV candlestick chart with volume bars, symbol selection, range controls, zoom, pan, and crosshair details.
- Portfolio page with locally persisted add/remove position actions, weighted average cost, and CSV export.
- Watchlist page with add/remove symbols; preferences are stored in the browser.
- Market news page with TanStack Query pagination and loading/error feedback. Its stories are mock data.
- Dark, light, and high contrast themes; responsive sidebar drawer for small screens.
- Keyboard-operable portfolio/watchlist dialogs with input constraints and focus trapping.
- Storybook catalog for shared button variants and the candlestick chart, with Autodocs and accessibility addon support.

## Design tokens

Theme colors, spacing, typography, border radii, and elevation are centralized in [`src/styles/tokens.css`](src/styles/tokens.css). See [`docs/design-tokens.md`](docs/design-tokens.md) for the token groups and theme behavior.

## Architecture

```mermaid
flowchart LR
  UI[React pages and components] --> ROUTER[React Router]
  UI --> QUERY[TanStack Query: mock market and news queries]
  UI --> STORE[Zustand: theme, watchlist, simulated prices]
  STORE --> LOCAL[Browser local storage]
  UI --> TOKENS[CSS custom property themes]
```

`src/App.tsx` currently contains the shell and page views. Chart rendering is isolated in `src/components/MarketChart.tsx`; shared buttons are in `src/components/Button.tsx`; market fixtures and types live in `src/data/market.ts`; shared client state lives in `src/store/useFinanceStore.ts`.

## Component catalog

Storybook documents the shared Button variants and MarketChart. Component stories include accessibility checks through the Storybook a11y addon. To add a component, create a `*.stories.tsx` file beside `src/stories` and cover each public variant.

## Notes

- The project was scaffolded with the current Vite template, so the installed versions may be newer than the versions named in the project brief.
- The current chart is rendered with SVG and CSS; market/news are simulation fixtures. No API keys or environment variables are required.
- Storybook is configured with docs, accessibility, and Vitest story integration. The Playwright browser binary did not install automatically; run `npx playwright install chromium` before running browser-based checks.
- Playwright end-to-end coverage, Vitest coverage reports, Lighthouse results, and the recorded demo are still outstanding; do not treat a successful production build as evidence that those deliverables passed.
