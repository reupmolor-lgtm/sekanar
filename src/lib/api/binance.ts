import type { BinanceTicker } from "@/lib/types";
import { safeJson } from "./fetch-with-timeout";

const BASE = "https://api.binance.com/api/v3";

interface RawTicker {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  volume: string;
  quoteVolume: string;
}

export async function fetch24hTickers(symbols: string[]): Promise<{ data: BinanceTicker[]; ok: boolean }> {
  const param = encodeURIComponent(JSON.stringify(symbols));
  const url = `${BASE}/ticker/24hr?symbols=${param}`;
  const { data, ok } = await safeJson<RawTicker[]>(url, { timeoutMs: 7000 }, [], "binance/24hr");
  const parsed = (data ?? []).map((t) => ({
    symbol: t.symbol,
    lastPrice: Number(t.lastPrice),
    priceChangePercent: Number(t.priceChangePercent),
    volume: Number(t.volume),
    quoteVolume: Number(t.quoteVolume),
  }));
  return { data: parsed, ok };
}

export async function pingBinance(): Promise<boolean> {
  const { ok } = await safeJson<unknown>(`${BASE}/ping`, { timeoutMs: 5000 }, {}, "binance/ping");
  return ok;
}
