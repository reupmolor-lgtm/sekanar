"use client";
import * as React from "react";
import { Coins, Search } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { TokenAvatar } from "@/components/common/TokenAvatar";
import { PriceChange } from "@/components/common/PriceChange";
import { RiskBadge } from "@/components/common/RiskBadge";
import { Sparkline } from "@/components/charts/Sparkline";
import { LiveBadge } from "@/components/common/FallbackBadge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMarkets } from "@/lib/data/useMarkets";
import { useWatchlistStore } from "@/lib/stores/watchlist";
import { useGlobalMarket } from "@/lib/data/useGlobalMarket";
import { formatPercent, formatUsd, formatUsdCompact } from "@/lib/utils/format";
import type { CoinMarket, RiskPulse, TokenCategory } from "@/lib/types";
import { Star, StarOff } from "lucide-react";
import { toast } from "sonner";

const SORT_OPTIONS = [
  { value: "market_cap", label: "Market cap" },
  { value: "volume", label: "24h volume" },
  { value: "change_24h", label: "24h change" },
  { value: "change_7d", label: "7d change" },
];

const CATEGORIES: ("All" | TokenCategory)[] = [
  "All",
  "Layer 1",
  "DeFi",
  "Meme",
  "AI",
  "Stablecoin",
  "Exchange Token",
];

function riskPulse(coin: CoinMarket): RiskPulse {
  const move = Math.abs(coin.price_change_percentage_24h ?? 0);
  if (move > 10) return "high";
  if (move > 4) return "medium";
  return "low";
}

export default function MarketPage() {
  const { data, loading, isFallback } = useMarkets(100);
  const { btc_dominance, eth_dominance } = useGlobalMarket();
  const [search, setSearch] = React.useState("");
  const [sort, setSort] = React.useState("market_cap");
  const [category, setCategory] = React.useState<string>("All");
  const [page, setPage] = React.useState(0);
  const [detail, setDetail] = React.useState<CoinMarket | null>(null);
  const watchlist = useWatchlistStore();

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    let arr = [...data];
    if (category !== "All") arr = arr.filter((c) => c.category === category);
    if (q) {
      arr = arr.filter(
        (c) =>
          c.symbol.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q),
      );
    }
    arr.sort((a, b) => {
      switch (sort) {
        case "volume":
          return b.total_volume - a.total_volume;
        case "change_24h":
          return (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0);
        case "change_7d":
          return (
            (b.price_change_percentage_7d_in_currency ?? 0) -
            (a.price_change_percentage_7d_in_currency ?? 0)
          );
        default:
          return b.market_cap - a.market_cap;
      }
    });
    return arr;
  }, [data, search, sort, category]);

  const pageSize = 20;
  const paged = filtered.slice(page * pageSize, page * pageSize + pageSize);

  const categories = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const c of data) map.set(c.category ?? "Other", (map.get(c.category ?? "Other") ?? 0) + 1);
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [data]);

  const gainers = React.useMemo(
    () =>
      [...data]
        .sort((a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0))
        .slice(0, 5),
    [data],
  );
  const losers = React.useMemo(
    () =>
      [...data]
        .sort((a, b) => (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0))
        .slice(0, 5),
    [data],
  );

  const volatility = React.useMemo(
    () =>
      [...data]
        .sort(
          (a, b) =>
            Math.abs(b.price_change_percentage_24h ?? 0) - Math.abs(a.price_change_percentage_24h ?? 0),
        )
        .slice(0, 6),
    [data],
  );

  const toggleWatch = (c: CoinMarket) => {
    if (watchlist.has(c.id)) {
      watchlist.remove(c.id);
      toast.info(`${c.symbol.toUpperCase()} removed from watchlist`);
    } else {
      watchlist.add({ id: c.id, symbol: c.symbol, name: c.name, image: c.image });
      toast.success(`${c.symbol.toUpperCase()} added to watchlist`);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<Coins className="h-5 w-5" />}
        title="Market Overview"
        description="Top 100 cryptocurrencies, categories, dominance and volatility ranking"
        action={
          <div className="flex items-center gap-2">
            <Badge variant="outline">BTC {formatPercent(btc_dominance ?? 0, 1)}</Badge>
            <Badge variant="outline">ETH {formatPercent(eth_dominance ?? 0, 1)}</Badge>
            <LiveBadge isFallback={isFallback} />
          </div>
        }
      />

      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder="Search by name, symbol…"
              className="pl-9"
            />
          </div>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
            Showing {paged.length} of {filtered.length}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Token</th>
                  <th className="px-3 py-2 text-right">Price</th>
                  <th className="px-3 py-2 text-right">24h</th>
                  <th className="px-3 py-2 text-right">7d</th>
                  <th className="px-3 py-2 text-right">Market Cap</th>
                  <th className="px-3 py-2 text-right">Volume</th>
                  <th className="px-3 py-2">Trend (7d)</th>
                  <th className="px-3 py-2">Risk</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {loading && data.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-3 py-6 text-center text-sm text-muted-foreground">
                      Loading markets…
                    </td>
                  </tr>
                ) : null}
                {paged.map((c, i) => {
                  const sparkline = c.sparkline_in_7d?.price ?? [];
                  const risk = riskPulse(c);
                  const fav = watchlist.has(c.id);
                  return (
                    <tr
                      key={c.id}
                      className="cursor-pointer border-t border-border/60 hover:bg-accent/40"
                      onClick={() => setDetail(c)}
                    >
                      <td className="px-3 py-2 text-xs text-muted-foreground">
                        {c.market_cap_rank ?? page * pageSize + i + 1}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <TokenAvatar symbol={c.symbol} image={c.image} size={22} />
                          <div>
                            <div className="font-medium uppercase">{c.symbol}</div>
                            <div className="text-[11px] text-muted-foreground">{c.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatUsd(c.current_price)}</td>
                      <td className="px-3 py-2 text-right">
                        <PriceChange value={c.price_change_percentage_24h} />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <PriceChange value={c.price_change_percentage_7d_in_currency ?? null} />
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {formatUsdCompact(c.market_cap)}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {formatUsdCompact(c.total_volume)}
                      </td>
                      <td className="px-3 py-2" style={{ minWidth: 110 }}>
                        <Sparkline
                          data={sparkline}
                          positive={(c.price_change_percentage_7d_in_currency ?? 0) >= 0}
                          height={36}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <RiskBadge level={risk} />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatch(c);
                          }}
                          aria-label="Toggle watch"
                        >
                          {fav ? <Star className="h-4 w-4 text-warning" /> : <StarOff className="h-4 w-4" />}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border px-3 py-2 text-xs text-muted-foreground">
            <span>
              Page {page + 1} of {Math.max(1, Math.ceil(filtered.length / pageSize))}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= Math.ceil(filtered.length / pageSize)}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Category mix</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Tooltip
                  contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }}
                />
                <Pie data={categories} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
                  {categories.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={["#818cf8", "#22c55e", "#f59e0b", "#38bdf8", "#ec4899", "#a855f7", "#94a3b8"][i % 7]}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <ul className="mt-2 space-y-1 text-xs">
              {categories.map((c, i) => (
                <li key={c.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        background: ["#818cf8", "#22c55e", "#f59e0b", "#38bdf8", "#ec4899", "#a855f7", "#94a3b8"][i % 7],
                      }}
                    />
                    {c.name}
                  </span>
                  <span className="text-muted-foreground tabular-nums">{c.value}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top gainers (24h)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {gainers.map((c) => (
              <Row key={c.id} coin={c} />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top losers (24h)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {losers.map((c) => (
              <Row key={c.id} coin={c} />
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Volatility ranking</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {volatility.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-border bg-card/60 p-3 text-sm"
            >
              <div className="flex items-center gap-2">
                <TokenAvatar symbol={c.symbol} image={c.image} size={20} />
                <span className="font-semibold uppercase">{c.symbol}</span>
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{c.name}</div>
              <div className="mt-1.5">
                <PriceChange value={c.price_change_percentage_24h} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent>
          {detail ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <TokenAvatar symbol={detail.symbol} image={detail.image} size={24} />
                  {detail.name}
                  <Badge variant="outline">{detail.symbol.toUpperCase()}</Badge>
                </DialogTitle>
                <DialogDescription>
                  Rank #{detail.market_cap_rank} · Category {detail.category ?? "Other"}
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Detail label="Price" value={formatUsd(detail.current_price)} />
                <Detail label="24h Change" value={formatPercent(detail.price_change_percentage_24h)} />
                <Detail label="Market cap" value={formatUsdCompact(detail.market_cap)} />
                <Detail label="24h Volume" value={formatUsdCompact(detail.total_volume)} />
                <Detail label="7d Change" value={formatPercent(detail.price_change_percentage_7d_in_currency ?? null)} />
                <Detail label="Risk pulse" value={riskPulse(detail).toUpperCase()} />
              </div>
              <Sparkline data={detail.sparkline_in_7d?.price ?? []} positive={(detail.price_change_percentage_7d_in_currency ?? 0) >= 0} height={80} />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => toggleWatch(detail)}>
                  {watchlist.has(detail.id) ? "Remove from watchlist" : "Add to watchlist"}
                </Button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ coin }: { coin: CoinMarket }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-sm">
      <div className="flex items-center gap-2 truncate">
        <TokenAvatar symbol={coin.symbol} image={coin.image} size={18} />
        <span className="font-medium uppercase">{coin.symbol}</span>
        <span className="truncate text-xs text-muted-foreground">{coin.name}</span>
      </div>
      <PriceChange value={coin.price_change_percentage_24h} />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 px-3 py-2">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-medium">{value}</div>
    </div>
  );
}
