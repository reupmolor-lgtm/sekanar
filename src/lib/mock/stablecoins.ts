import type { StablecoinPeg } from "@/lib/types";

export const FALLBACK_STABLECOINS: StablecoinPeg[] = [
  { id: "tether", symbol: "USDT", name: "Tether", price: 1.0001, pegDeviation: 0.0001, marketCap: 121_000_000_000, volume24h: 38_000_000_000, status: "Healthy" },
  { id: "usd-coin", symbol: "USDC", name: "USD Coin", price: 0.9997, pegDeviation: 0.0003, marketCap: 36_000_000_000, volume24h: 7_000_000_000, status: "Healthy" },
  { id: "dai", symbol: "DAI", name: "Dai", price: 0.9989, pegDeviation: 0.0011, marketCap: 5_300_000_000, volume24h: 320_000_000, status: "Healthy" },
  { id: "first-digital-usd", symbol: "FDUSD", name: "First Digital USD", price: 1.0008, pegDeviation: 0.0008, marketCap: 3_100_000_000, volume24h: 4_100_000_000, status: "Healthy" },
  { id: "paypal-usd", symbol: "PYUSD", name: "PayPal USD", price: 0.9991, pegDeviation: 0.0009, marketCap: 720_000_000, volume24h: 24_000_000, status: "Healthy" },
  { id: "true-usd", symbol: "TUSD", name: "TrueUSD", price: 0.9912, pegDeviation: 0.0088, marketCap: 510_000_000, volume24h: 18_000_000, status: "Watch" },
];

export const STABLECOIN_DOMINANCE = FALLBACK_STABLECOINS.map((s) => ({
  symbol: s.symbol,
  value: s.marketCap,
}));

export const STABLECOIN_SUPPLY_HISTORY = (() => {
  const points: { timestamp: string; USDT: number; USDC: number; DAI: number }[] = [];
  const now = Date.now();
  for (let i = 30; i >= 0; i--) {
    const ts = new Date(now - i * 24 * 60 * 60 * 1000).toISOString();
    points.push({
      timestamp: ts,
      USDT: 118_000_000_000 + i * 100_000_000 + Math.sin(i / 3) * 500_000_000,
      USDC: 35_000_000_000 + i * 30_000_000 + Math.cos(i / 4) * 200_000_000,
      DAI: 5_200_000_000 + i * 5_000_000 + Math.sin(i / 5) * 80_000_000,
    });
  }
  return points;
})();
