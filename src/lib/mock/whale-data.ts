import type { Chain, Severity, WhaleTransaction, WhaleTxType } from "@/lib/types";

const CHAINS: Chain[] = ["Ethereum", "Bitcoin", "Tron", "BSC", "Solana", "Polygon", "Arbitrum", "Optimism"];
const TOKENS = ["USDT", "USDC", "BTC", "ETH", "BNB", "SOL", "WBTC", "DAI", "FDUSD", "MATIC"];
const TYPES: WhaleTxType[] = [
  "exchange_deposit",
  "exchange_withdrawal",
  "unknown_wallet",
  "bridge_transfer",
  "stablecoin_mint",
  "stablecoin_burn",
];
const EXCHANGES = ["Binance", "Coinbase", "Kraken", "OKX", "Bybit", "KuCoin"];
const LABELS = [
  "Unknown Whale",
  "Smart Money Wallet",
  "DeFi Treasury",
  "MEV Bot",
  "Cold Storage",
  "Bridge Contract",
  "Stablecoin Issuer",
  "Market Maker",
];

const EXPLORERS: Record<Chain, string> = {
  Ethereum: "https://etherscan.io/tx/",
  Bitcoin: "https://blockchain.com/btc/tx/",
  Tron: "https://tronscan.org/#/transaction/",
  BSC: "https://bscscan.com/tx/",
  Solana: "https://solscan.io/tx/",
  Polygon: "https://polygonscan.com/tx/",
  Arbitrum: "https://arbiscan.io/tx/",
  Optimism: "https://optimistic.etherscan.io/tx/",
};

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

function pick<T>(rnd: () => number, arr: T[]): T {
  return arr[Math.floor(rnd() * arr.length)];
}

function hexHash(rnd: () => number, length = 64): string {
  let s = "0x";
  const chars = "0123456789abcdef";
  for (let i = 0; i < length; i++) {
    s += chars[Math.floor(rnd() * chars.length)];
  }
  return s;
}

function severityFromUsd(usd: number): Severity {
  if (usd >= 50_000_000) return "critical";
  if (usd >= 10_000_000) return "high";
  if (usd >= 1_000_000) return "medium";
  return "low";
}

export function generateMockWhaleTransactions(count = 50, seed = Date.now()): WhaleTransaction[] {
  const rnd = seeded(seed);
  const txs: WhaleTransaction[] = [];
  for (let i = 0; i < count; i++) {
    const chain = pick(rnd, CHAINS);
    const token = pick(rnd, TOKENS);
    const type = pick(rnd, TYPES);
    const usd = Math.floor(rnd() * 90_000_000) + 800_000;
    const amount = token === "BTC" ? usd / 65000 : token === "ETH" ? usd / 3400 : usd;
    const fromLabel = type === "exchange_withdrawal" ? pick(rnd, EXCHANGES) : pick(rnd, LABELS);
    const toLabel = type === "exchange_deposit" ? pick(rnd, EXCHANGES) : pick(rnd, LABELS);
    const hash = hexHash(rnd, chain === "Bitcoin" ? 60 : 64);
    txs.push({
      id: `tx_${i.toString().padStart(4, "0")}`,
      hash,
      chain,
      token,
      amount,
      usdValue: usd,
      fromLabel,
      toLabel,
      type,
      severity: severityFromUsd(usd),
      timestamp: new Date(Date.now() - Math.floor(rnd() * 1000 * 60 * 60 * 36)).toISOString(),
      explorerUrl: `${EXPLORERS[chain]}${hash}`,
    });
  }
  return txs.sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
}

export const MOCK_WHALE_TRANSACTIONS: WhaleTransaction[] = generateMockWhaleTransactions(50, 1700000000);
