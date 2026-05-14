import type { CoinMarket, GlobalMarket, TokenCategory } from "@/lib/types";
import { safeJson } from "./fetch-with-timeout";

const BASE = "https://api.coingecko.com/api/v3";

const CATEGORY_MAP: Record<string, TokenCategory> = {
  bitcoin: "Layer 1",
  ethereum: "Layer 1",
  solana: "Layer 1",
  cardano: "Layer 1",
  avalanche: "Layer 1",
  polkadot: "Layer 1",
  cosmos: "Layer 1",
  near: "Layer 1",
  uniswap: "DeFi",
  aave: "DeFi",
  maker: "DeFi",
  curve: "DeFi",
  lido: "DeFi",
  dogecoin: "Meme",
  shiba: "Meme",
  pepe: "Meme",
  worldcoin: "AI",
  fetch: "AI",
  render: "AI",
  tether: "Stablecoin",
  "usd-coin": "Stablecoin",
  dai: "Stablecoin",
  "first-digital-usd": "Stablecoin",
  paypal: "Stablecoin",
  bnb: "Exchange Token",
  binancecoin: "Exchange Token",
  cronos: "Exchange Token",
  okb: "Exchange Token",
  kucoin: "Exchange Token",
};

export function inferCategoryFromId(id: string): TokenCategory {
  const lower = id.toLowerCase();
  for (const [key, category] of Object.entries(CATEGORY_MAP)) {
    if (lower.includes(key)) return category;
  }
  return "Other";
}

export async function fetchMarkets(perPage = 100): Promise<{ data: CoinMarket[]; ok: boolean }> {
  const url = `${BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=1&sparkline=true&price_change_percentage=24h%2C7d`;
  const { data, ok } = await safeJson<CoinMarket[]>(url, { timeoutMs: 9000 }, [], "coingecko/markets");
  const enriched = (data ?? []).map((c) => ({ ...c, category: inferCategoryFromId(c.id) }));
  return { data: enriched, ok };
}

export async function fetchSimplePrice(ids: string[]): Promise<{
  data: Record<string, { usd?: number; usd_24h_change?: number }>;
  ok: boolean;
}> {
  const url = `${BASE}/simple/price?ids=${ids.join(",")}&vs_currencies=usd&include_24hr_change=true`;
  return safeJson<Record<string, { usd?: number; usd_24h_change?: number }>>(
    url,
    { timeoutMs: 7000 },
    {},
    "coingecko/simple",
  );
}

interface RawGlobalMarket {
  data?: {
    total_market_cap?: { usd?: number };
    total_volume?: { usd?: number };
    market_cap_percentage?: Record<string, number>;
    active_cryptocurrencies?: number;
    markets?: number;
    market_cap_change_percentage_24h_usd?: number;
  };
}

export async function fetchGlobalMarket(): Promise<{ data: GlobalMarket | null; ok: boolean }> {
  const url = `${BASE}/global`;
  const { data, ok } = await safeJson<RawGlobalMarket>(url, { timeoutMs: 7000 }, {}, "coingecko/global");
  if (!ok || !data?.data) return { data: null, ok };
  const d = data.data;
  return {
    data: {
      total_market_cap_usd: d.total_market_cap?.usd ?? 0,
      total_volume_usd: d.total_volume?.usd ?? 0,
      btc_dominance: d.market_cap_percentage?.btc ?? 0,
      eth_dominance: d.market_cap_percentage?.eth ?? 0,
      active_cryptocurrencies: d.active_cryptocurrencies ?? 0,
      markets: d.markets ?? 0,
      market_cap_change_percentage_24h_usd: d.market_cap_change_percentage_24h_usd ?? 0,
    },
    ok: true,
  };
}

export async function pingCoinGecko(): Promise<boolean> {
  const { ok } = await safeJson<{ gecko_says?: string }>(
    `${BASE}/ping`,
    { timeoutMs: 5000 },
    {},
    "coingecko/ping",
  );
  return ok;
}
