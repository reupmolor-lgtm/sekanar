# Sekanar – Crypto Whale & Exchange Intelligence Dashboard

A Next.js 16 dashboard for monitoring whale transactions, exchange flows, stablecoin
peg health, and market risk. Built with TypeScript, Tailwind CSS v4, Recharts, Zustand,
and a small set of Radix UI primitives. Vercel-deployable out of the box.

> **Disclaimer**: This is an educational analytics tool. None of the content is
> financial advice. APIs are public, free tier endpoints with mock fallbacks so
> the app never breaks when a provider rate-limits or goes down.

## Features

- **Overview (`/`)** – BTC/ETH price, total market cap, 24h volume, whale activity
  trend, exchange netflow, four composite risk score gauges, top gainers/losers,
  market heatmap, recent alerts, and a watchlist preview.
- **Whale Tracker (`/whale-tracker`)** – Filterable feed of large transactions with
  chain / token / type / severity / time-range / min-USD filters, hourly timeline
  chart, top destinations, top whale tokens, and a detail modal with explorer
  links.
- **Exchange Flows (`/exchange-flows`)** – 24h / 7d / 30d window, exchange & token
  filters, inflow vs outflow chart, net flow timeline, plain-language pressure
  interpretation, exchange leaderboard, and per-token flows.
- **Stablecoins (`/stablecoins`)** – Peg monitor for USDT / USDC / DAI / FDUSD /
  PYUSD / TUSD with deviation and status, stablecoin health score, supply history
  chart, dominance pie, and a depeg alert grid.
- **Market (`/market`)** – Top 100 coins with search, sort, category filter, and
  paged table including sparkline, 24h, 7d, market cap, volume, risk, and a
  watchlist star. Category mix, gainers, losers, volatility ranking, and a coin
  detail modal.
- **Alerts (`/alerts`)** – Alert feed with severity badges and category labels +
  a Settings tab for min-whale USD, depeg threshold, watched tokens, watched
  exchanges, toast toggle, and per-category enable switches. Generate test
  alerts, mark all read, clear, persist to `localStorage`.
- **Watchlist (`/watchlist`)** – Add/remove tokens, per-token target price and
  note, distance to target, summary stats (best / worst / highest volume).
  Persisted in `localStorage`.
- **Reports (`/reports`)** – Daily intelligence summary with score gauges, market
  summary, risk signals, watchlist summary and suggested focus areas. Preview,
  Markdown and JSON tabs. Copy & download buttons.
- **Settings (`/settings`)** – Theme (dark / light / system), data mode (live /
  demo), auto refresh interval, live API status (CoinGecko / DefiLlama /
  Binance) with recheck, and one-click reset for settings, alerts and watchlist.

## Tech stack

- Next.js 16 App Router, React 19, TypeScript (strict)
- Tailwind CSS v4 with custom dark-first design tokens
- Radix UI primitives, lucide-react icons
- Recharts for area / bar / pie / line charts
- Zustand + `persist` middleware for settings / alerts / watchlist
- Sonner for toast notifications

## Data sources

All APIs are public and free. Every fetch is wrapped in a timeout + try/catch +
fallback handler so the UI never crashes. When a provider fails or is in
**Demo** mode, the app transparently swaps to seeded mock data.

- [CoinGecko](https://www.coingecko.com/api/documentation) – global market,
  simple price, top coins.
- [DefiLlama Stablecoins](https://defillama.com/docs/api) – stablecoin
  circulating supply and prices.
- [Binance public REST](https://binance-docs.github.io/apidocs/spot/en/) – used
  only for the status ping; no keys required.

Mock data (50 whale transactions, 7 exchanges × 6 tokens × 30 days of flows,
stablecoin supply history, alerts) is generated from a seeded PRNG so output
is deterministic.

## Getting started

Requires Node `>=18.18` (tested on Node 22).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # eslint
```

No environment variables are required. The app works fully without API keys.

## Deployment

The project is Vercel-ready – there are no API routes, no edge runtime
requirements, and every page is statically renderable. Push to GitHub and
import the repo into Vercel, or run `vercel` from the project root.

## Project structure

```
src/
├── app/                 # Next.js App Router pages (one folder per route)
├── components/
│   ├── charts/          # ChartCard, AreaTrend, InflowOutflowChart, Sparkline
│   ├── common/          # StatCard, RiskBadge, States, Skeletons, etc.
│   ├── dashboard/       # ScoreGauge, MarketHeatmap, WhaleTransactionTable...
│   ├── icons/           # custom Whale SVG + lucide re-exports
│   ├── layout/          # AppShell, AppSidebar, Topbar
│   ├── providers/       # ThemeProvider
│   └── ui/              # Radix primitives (button, dialog, etc.)
└── lib/
    ├── api/             # CoinGecko / DefiLlama / Binance clients + fetch utils
    ├── data/            # SWR-style hooks (useGlobalMarket, useMarkets, ...)
    ├── hooks/           # useSafeFetch
    ├── mock/            # seeded mock data
    ├── scoring/         # whale / pressure / stablecoin / market risk scores
    ├── stores/          # Zustand stores (settings, alerts, watchlist)
    ├── types.ts         # shared types
    └── utils/           # formatters, cn()
```

## Disclaimer

This dashboard is an **educational simulation**. Whale transactions and
exchange flow values shown are illustrative mock data, not live on-chain
events. Always verify any signal against authoritative sources before making
decisions.
