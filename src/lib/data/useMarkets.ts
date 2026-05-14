"use client";
import { useCallback } from "react";
import { fetchMarkets, inferCategoryFromId } from "@/lib/api/coingecko";
import { useSafeFetch } from "@/lib/hooks/useSafeFetch";
import type { CoinMarket } from "@/lib/types";

const SEED_PRICES = [64750, 3160, 1, 1, 1, 168, 580, 0.62, 0.00002, 36];

function makeFallbackMarkets(): CoinMarket[] {
  const tokens = [
    ["bitcoin", "BTC", "Bitcoin"],
    ["ethereum", "ETH", "Ethereum"],
    ["tether", "USDT", "Tether"],
    ["usd-coin", "USDC", "USD Coin"],
    ["binancecoin", "BNB", "BNB"],
    ["solana", "SOL", "Solana"],
    ["xrp", "XRP", "XRP"],
    ["dogecoin", "DOGE", "Dogecoin"],
    ["shiba-inu", "SHIB", "Shiba Inu"],
    ["chainlink", "LINK", "Chainlink"],
  ];
  return tokens.map(([id, symbol, name], idx) => {
    const base = SEED_PRICES[idx] ?? 1;
    const sparkline = Array.from({ length: 168 }, (_, i) =>
      base * (0.92 + 0.16 * Math.sin(i / 6 + idx)),
    );
    return {
      id,
      symbol,
      name,
      current_price: base,
      market_cap: base * 1e9 * (10 - idx),
      market_cap_rank: idx + 1,
      total_volume: base * 1e8 * (10 - idx),
      price_change_percentage_24h: Math.sin(idx) * 4,
      price_change_percentage_7d_in_currency: Math.cos(idx) * 6,
      sparkline_in_7d: { price: sparkline },
      category: inferCategoryFromId(id),
    };
  });
}

const FALLBACK_MARKETS = makeFallbackMarkets();

export function useMarkets(perPage = 100) {
  const loader = useCallback(async () => {
    const { data, ok } = await fetchMarkets(perPage);
    return { data: data.length ? data : FALLBACK_MARKETS, ok: ok && data.length > 0 };
  }, [perPage]);
  return useSafeFetch<CoinMarket[]>({ loader, fallback: FALLBACK_MARKETS });
}
