"use client";
import * as React from "react";
import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TokenAvatar } from "@/components/common/TokenAvatar";
import { PriceChange } from "@/components/common/PriceChange";
import { RiskBadge } from "@/components/common/RiskBadge";
import { EmptyState } from "@/components/common/States";
import { useWatchlistStore } from "@/lib/stores/watchlist";
import { useMarkets } from "@/lib/data/useMarkets";
import type { CoinMarket, RiskPulse } from "@/lib/types";
import { formatPercent, formatUsd, formatUsdCompact } from "@/lib/utils/format";

function riskPulse(change?: number | null): RiskPulse {
  const v = Math.abs(change ?? 0);
  if (v > 10) return "high";
  if (v > 4) return "medium";
  return "low";
}

export default function WatchlistPage() {
  const items = useWatchlistStore((s) => s.items);
  const remove = useWatchlistStore((s) => s.remove);
  const update = useWatchlistStore((s) => s.update);
  const { data } = useMarkets(100);

  const enriched = items.map((w) => {
    const coin = data.find((m) => m.id === w.id);
    return { watch: w, coin };
  });

  const summary = React.useMemo(() => {
    const valid = enriched.filter((e) => e.coin) as { watch: typeof items[number]; coin: CoinMarket }[];
    if (!valid.length) return null;
    const avg = valid.reduce((acc, e) => acc + (e.coin.price_change_percentage_24h ?? 0), 0) / valid.length;
    const best = valid.reduce((acc, e) =>
      (e.coin.price_change_percentage_24h ?? 0) > (acc.coin.price_change_percentage_24h ?? 0) ? e : acc,
    );
    const worst = valid.reduce((acc, e) =>
      (e.coin.price_change_percentage_24h ?? 0) < (acc.coin.price_change_percentage_24h ?? 0) ? e : acc,
    );
    const highestVol = valid.reduce((acc, e) =>
      (e.coin.total_volume ?? 0) > (acc.coin.total_volume ?? 0) ? e : acc,
    );
    return { avg, best, worst, highestVol };
  }, [enriched]);

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<Star className="h-5 w-5" />}
        title="Watchlist"
        description="Personal watchlist saved locally in your browser"
        action={
          <Button variant="outline" size="sm" asChild>
            <Link href="/market">Browse markets</Link>
          </Button>
        }
      />

      {summary ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatTile label="Avg 24h" value={formatPercent(summary.avg)} tone={summary.avg >= 0 ? "success" : "danger"} />
          <StatTile
            label="Best performer"
            value={`${summary.best.coin.symbol.toUpperCase()}  ${formatPercent(summary.best.coin.price_change_percentage_24h)}`}
            tone="success"
          />
          <StatTile
            label="Worst performer"
            value={`${summary.worst.coin.symbol.toUpperCase()}  ${formatPercent(summary.worst.coin.price_change_percentage_24h)}`}
            tone="danger"
          />
          <StatTile
            label="Highest volume"
            value={`${summary.highestVol.coin.symbol.toUpperCase()}  ${formatUsdCompact(summary.highestVol.coin.total_volume)}`}
            tone="info"
          />
        </div>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          title="Watchlist is empty"
          description="Add tokens from the Market page by clicking the star button."
          action={
            <Button variant="outline" asChild>
              <Link href="/market">Go to market</Link>
            </Button>
          }
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Tracked tokens</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left">Token</th>
                    <th className="px-3 py-2 text-right">Price</th>
                    <th className="px-3 py-2 text-right">24h</th>
                    <th className="px-3 py-2 text-right">Market cap</th>
                    <th className="px-3 py-2 text-right">Volume</th>
                    <th className="px-3 py-2 text-left">Risk</th>
                    <th className="px-3 py-2 text-left">Target / Note</th>
                    <th className="px-3 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enriched.map(({ watch, coin }) => {
                    const target = watch.targetPrice;
                    const price = coin?.current_price ?? 0;
                    const distance = target ? ((target - price) / price) * 100 : null;
                    return (
                      <tr key={watch.id} className="border-t border-border/60">
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <TokenAvatar symbol={watch.symbol} image={watch.image} size={20} />
                            <div>
                              <div className="font-medium uppercase">{watch.symbol}</div>
                              <div className="text-[11px] text-muted-foreground">{watch.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {coin ? formatUsd(coin.current_price) : "—"}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <PriceChange value={coin?.price_change_percentage_24h ?? null} />
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {coin ? formatUsdCompact(coin.market_cap) : "—"}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {coin ? formatUsdCompact(coin.total_volume) : "—"}
                        </td>
                        <td className="px-3 py-2">
                          <RiskBadge level={riskPulse(coin?.price_change_percentage_24h)} />
                        </td>
                        <td className="px-3 py-2 text-xs">
                          <div className="flex flex-col gap-1">
                            <Input
                              placeholder="Target price"
                              type="number"
                              value={watch.targetPrice ?? ""}
                              onChange={(e) =>
                                update(watch.id, {
                                  targetPrice: e.target.value === "" ? undefined : Number(e.target.value),
                                })
                              }
                              className="h-7 w-28 text-xs"
                            />
                            <Input
                              placeholder="Note"
                              value={watch.note ?? ""}
                              onChange={(e) => update(watch.id, { note: e.target.value })}
                              className="h-7 w-44 text-xs"
                            />
                            {distance !== null ? (
                              <span
                                className={`text-[11px] ${
                                  Math.abs(distance) < 1
                                    ? "text-success"
                                    : distance > 0
                                      ? "text-info"
                                      : "text-warning"
                                }`}
                              >
                                {distance > 0 ? "+" : ""}
                                {distance.toFixed(2)}% to target
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(watch.id)}
                            aria-label="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatTile({
  label,
  value,
  tone = "info",
}: {
  label: string;
  value: string;
  tone?: "success" | "danger" | "info";
}) {
  const color =
    tone === "success" ? "var(--success)" : tone === "danger" ? "var(--danger)" : "var(--info)";
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-semibold" style={{ color }}>
        {value}
      </div>
    </div>
  );
}
