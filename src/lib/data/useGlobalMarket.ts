"use client";
import { useCallback, useMemo } from "react";
import { fetchGlobalMarket, fetchSimplePrice } from "@/lib/api/coingecko";
import { useSafeFetch } from "@/lib/hooks/useSafeFetch";
import type { GlobalMarket } from "@/lib/types";

const FALLBACK: GlobalMarket = {
  total_market_cap_usd: 2_410_000_000_000,
  total_volume_usd: 78_400_000_000,
  btc_dominance: 54.4,
  eth_dominance: 16.8,
  active_cryptocurrencies: 12000,
  markets: 950,
  market_cap_change_percentage_24h_usd: -1.2,
};

interface PriceState {
  btc?: { usd?: number; usd_24h_change?: number };
  eth?: { usd?: number; usd_24h_change?: number };
}

const FALLBACK_PRICES: PriceState = {
  btc: { usd: 64750, usd_24h_change: -0.86 },
  eth: { usd: 3160, usd_24h_change: -1.42 },
};

export function useGlobalMarket() {
  const loadGlobal = useCallback(async () => {
    const { data, ok } = await fetchGlobalMarket();
    return { data: data ?? FALLBACK, ok: ok && !!data };
  }, []);

  const loadPrices = useCallback(async () => {
    const { data, ok } = await fetchSimplePrice(["bitcoin", "ethereum"]);
    return { data: { btc: data.bitcoin, eth: data.ethereum } as PriceState, ok };
  }, []);

  const globalQ = useSafeFetch<GlobalMarket>({ loader: loadGlobal, fallback: FALLBACK });
  const pricesQ = useSafeFetch<PriceState>({ loader: loadPrices, fallback: FALLBACK_PRICES });

  return useMemo(
    () => ({
      ...globalQ.data,
      btcPrice: pricesQ.data.btc?.usd ?? null,
      ethPrice: pricesQ.data.eth?.usd ?? null,
      btcChange: pricesQ.data.btc?.usd_24h_change ?? null,
      ethChange: pricesQ.data.eth?.usd_24h_change ?? null,
      marketCap: globalQ.data.total_market_cap_usd,
      volume: globalQ.data.total_volume_usd,
      loading: globalQ.loading || pricesQ.loading,
      isFallback: globalQ.isFallback || pricesQ.isFallback,
      error: globalQ.error || pricesQ.error,
      refresh: () => {
        globalQ.refresh();
        pricesQ.refresh();
      },
      lastUpdated: globalQ.lastUpdated,
    }),
    [globalQ, pricesQ],
  );
}
