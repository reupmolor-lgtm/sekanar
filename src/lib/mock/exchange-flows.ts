import type { ExchangeFlowPoint, ExchangeName } from "@/lib/types";

const EXCHANGES: ExchangeName[] = ["Binance", "Coinbase", "OKX", "Bybit", "Kraken", "KuCoin", "Bitfinex"];
const TOKENS = ["BTC", "ETH", "USDT", "USDC", "SOL", "BNB"];

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

export function generateExchangeFlows(
  hours = 24,
  seed = 1700000123,
): ExchangeFlowPoint[] {
  const rnd = seeded(seed);
  const points: ExchangeFlowPoint[] = [];
  const now = Date.now();
  for (let h = 0; h < hours; h++) {
    const ts = new Date(now - (hours - h) * 60 * 60 * 1000).toISOString();
    for (const ex of EXCHANGES) {
      for (const token of TOKENS) {
        const base = (token === "BTC" ? 30 : token === "ETH" ? 25 : 18) * 1_000_000;
        const inflow = base * (0.4 + rnd());
        const outflow = base * (0.4 + rnd());
        points.push({
          timestamp: ts,
          exchange: ex,
          token,
          inflowUsd: Math.round(inflow),
          outflowUsd: Math.round(outflow),
        });
      }
    }
  }
  return points;
}

export const MOCK_EXCHANGE_FLOWS_24H = generateExchangeFlows(24, 1700000123);
export const MOCK_EXCHANGE_FLOWS_7D = generateExchangeFlows(24 * 7, 1700001234);
export const MOCK_EXCHANGE_FLOWS_30D = generateExchangeFlows(24 * 30, 1700002345);

export function aggregateFlowByExchange(points: ExchangeFlowPoint[]) {
  const map = new Map<ExchangeName, { inflow: number; outflow: number; net: number }>();
  for (const p of points) {
    const e = map.get(p.exchange) ?? { inflow: 0, outflow: 0, net: 0 };
    e.inflow += p.inflowUsd;
    e.outflow += p.outflowUsd;
    e.net = e.outflow - e.inflow;
    map.set(p.exchange, e);
  }
  return Array.from(map.entries()).map(([exchange, v]) => ({ exchange, ...v }));
}

export function aggregateFlowByTime(points: ExchangeFlowPoint[]) {
  const map = new Map<string, { inflow: number; outflow: number }>();
  for (const p of points) {
    const e = map.get(p.timestamp) ?? { inflow: 0, outflow: 0 };
    e.inflow += p.inflowUsd;
    e.outflow += p.outflowUsd;
    map.set(p.timestamp, e);
  }
  return Array.from(map.entries())
    .map(([timestamp, v]) => ({ timestamp, ...v, net: v.outflow - v.inflow }))
    .sort((a, b) => +new Date(a.timestamp) - +new Date(b.timestamp));
}

export function aggregateFlowByToken(points: ExchangeFlowPoint[]) {
  const map = new Map<string, { inflow: number; outflow: number; net: number }>();
  for (const p of points) {
    const e = map.get(p.token) ?? { inflow: 0, outflow: 0, net: 0 };
    e.inflow += p.inflowUsd;
    e.outflow += p.outflowUsd;
    e.net = e.outflow - e.inflow;
    map.set(p.token, e);
  }
  return Array.from(map.entries()).map(([token, v]) => ({ token, ...v }));
}
