import { safeJson } from "./fetch-with-timeout";

const STABLE_API = "https://stablecoins.llama.fi";
const API = "https://api.llama.fi";

export interface LlamaStablecoin {
  id: number;
  name: string;
  symbol: string;
  pegType: string;
  pegMechanism: string;
  price?: number;
  circulating?: { peggedUSD?: number };
  chainCirculating?: Record<string, { current?: { peggedUSD?: number } }>;
}

export async function fetchStablecoins(): Promise<{ data: LlamaStablecoin[]; ok: boolean }> {
  const url = `${STABLE_API}/stablecoins?includePrices=true`;
  const { data, ok } = await safeJson<{ peggedAssets?: LlamaStablecoin[] }>(
    url,
    { timeoutMs: 9000 },
    {},
    "defillama/stablecoins",
  );
  return { data: data?.peggedAssets ?? [], ok };
}

export interface LlamaChainTvl {
  name: string;
  chainId: string | null;
  gecko_id: string | null;
  tvl: number;
  tokenSymbol?: string | null;
}

export async function fetchChainsTvl(): Promise<{ data: LlamaChainTvl[]; ok: boolean }> {
  const url = `${API}/v2/chains`;
  return safeJson<LlamaChainTvl[]>(url, { timeoutMs: 9000 }, [], "defillama/chains");
}

export async function pingDefiLlama(): Promise<boolean> {
  const { ok } = await safeJson<unknown>(
    `${STABLE_API}/stablecoins?includePrices=false`,
    { timeoutMs: 5000 },
    {},
    "defillama/ping",
  );
  return ok;
}
