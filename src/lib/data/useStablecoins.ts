"use client";
import { useCallback } from "react";
import { fetchStablecoins, type LlamaStablecoin } from "@/lib/api/defillama";
import { useSafeFetch } from "@/lib/hooks/useSafeFetch";
import type { StablecoinPeg } from "@/lib/types";
import { FALLBACK_STABLECOINS } from "@/lib/mock/stablecoins";

const TRACKED = ["USDT", "USDC", "DAI", "FDUSD", "PYUSD", "TUSD"];

function status(deviation: number): StablecoinPeg["status"] {
  const dev = Math.abs(deviation);
  if (dev <= 0.005) return "Healthy";
  if (dev <= 0.015) return "Watch";
  return "Risk";
}

function mapLlama(raw: LlamaStablecoin[]): StablecoinPeg[] {
  return raw
    .filter((r) => TRACKED.includes(r.symbol))
    .map((r) => {
      const price = r.price ?? 1;
      const deviation = price - 1;
      const mc = r.circulating?.peggedUSD ?? 0;
      return {
        id: r.id?.toString() ?? r.symbol,
        symbol: r.symbol,
        name: r.name,
        price,
        pegDeviation: deviation,
        marketCap: mc,
        volume24h: 0,
        status: status(deviation),
      } satisfies StablecoinPeg;
    });
}

export function useStablecoins() {
  const loader = useCallback(async () => {
    const { data, ok } = await fetchStablecoins();
    const mapped = mapLlama(data);
    if (!ok || mapped.length === 0) {
      return { data: FALLBACK_STABLECOINS, ok: false };
    }
    return { data: mapped, ok: true };
  }, []);
  return useSafeFetch<StablecoinPeg[]>({ loader, fallback: FALLBACK_STABLECOINS });
}
