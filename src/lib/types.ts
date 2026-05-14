export type ApiStatus = "online" | "degraded" | "offline" | "unknown";

export type Severity = "low" | "medium" | "high" | "critical";

export type RiskPulse = "low" | "medium" | "high";

export type Chain =
  | "Ethereum"
  | "Bitcoin"
  | "Tron"
  | "BSC"
  | "Solana"
  | "Polygon"
  | "Arbitrum"
  | "Optimism";

export type ExchangeName =
  | "Binance"
  | "Coinbase"
  | "OKX"
  | "Bybit"
  | "Kraken"
  | "KuCoin"
  | "Bitfinex";

export type WhaleTxType =
  | "exchange_deposit"
  | "exchange_withdrawal"
  | "unknown_wallet"
  | "bridge_transfer"
  | "stablecoin_mint"
  | "stablecoin_burn";

export interface WhaleTransaction {
  id: string;
  hash: string;
  chain: Chain;
  token: string;
  amount: number;
  usdValue: number;
  fromLabel: string;
  toLabel: string;
  type: WhaleTxType;
  severity: Severity;
  timestamp: string;
  explorerUrl: string;
}

export interface ExchangeFlowPoint {
  timestamp: string;
  exchange: ExchangeName;
  token: string;
  inflowUsd: number;
  outflowUsd: number;
}

export type AlertCategory =
  | "whale_transfer"
  | "exchange_deposit"
  | "exchange_withdrawal"
  | "stablecoin_depeg"
  | "btc_volatility"
  | "eth_volatility"
  | "unusual_volume";

export type AlertSeverity = "info" | "warning" | "critical";

export interface AlertItem {
  id: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  description: string;
  timestamp: string;
  read?: boolean;
  meta?: Record<string, string | number>;
}

export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  high_24h?: number;
  low_24h?: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d_in_currency?: number;
  sparkline_in_7d?: { price: number[] };
  category?: TokenCategory;
}

export type TokenCategory =
  | "Layer 1"
  | "DeFi"
  | "Meme"
  | "AI"
  | "Stablecoin"
  | "Exchange Token"
  | "Other";

export interface GlobalMarket {
  total_market_cap_usd: number;
  total_volume_usd: number;
  btc_dominance: number;
  eth_dominance: number;
  active_cryptocurrencies: number;
  markets: number;
  market_cap_change_percentage_24h_usd: number;
}

export interface StablecoinPeg {
  id: string;
  symbol: string;
  name: string;
  price: number;
  pegDeviation: number;
  marketCap: number;
  volume24h: number;
  status: "Healthy" | "Watch" | "Risk";
}

export interface DefiLlamaStablecoin {
  id: string;
  name: string;
  symbol: string;
  circulating: { peggedUSD?: number } | null;
  pegType: string;
  pegMechanism: string;
  price: number | null;
  chainBalances?: Record<string, { current: { peggedUSD?: number } }>;
}

export interface BinanceTicker {
  symbol: string;
  lastPrice: number;
  priceChangePercent: number;
  volume: number;
  quoteVolume: number;
}

export interface WatchlistEntry {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  note?: string;
  targetPrice?: number;
  addedAt: string;
}

export interface ScoringResult {
  score: number;
  label: string;
  explanation: string;
  level: "low" | "medium" | "high" | "critical";
}

export type RefreshInterval = "manual" | "30s" | "1m" | "5m";
export type DataMode = "live" | "demo";
export type ThemeMode = "light" | "dark" | "system";
