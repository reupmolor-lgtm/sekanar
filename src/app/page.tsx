"use client";
import * as React from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  Bitcoin,
  Coins,
  LayoutDashboard,
  ShieldHalf,
  Sparkles,
  TrendingUp,
  Waves,
} from "lucide-react";
import { StatCard } from "@/components/common/StatCard";
import { SectionHeader } from "@/components/common/SectionHeader";
import { LiveBadge } from "@/components/common/FallbackBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartCard } from "@/components/charts/ChartCard";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { InflowOutflowChart } from "@/components/charts/InflowOutflowChart";
import { ScoreGauge } from "@/components/dashboard/ScoreGauge";
import { MarketHeatmap } from "@/components/dashboard/MarketHeatmap";
import { WhaleTransactionTable } from "@/components/dashboard/WhaleTransactionTable";
import { PriceChange } from "@/components/common/PriceChange";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGlobalMarket } from "@/lib/data/useGlobalMarket";
import { useMarkets } from "@/lib/data/useMarkets";
import { useStablecoins } from "@/lib/data/useStablecoins";
import { MOCK_WHALE_TRANSACTIONS } from "@/lib/mock/whale-data";
import { aggregateFlowByTime, MOCK_EXCHANGE_FLOWS_24H } from "@/lib/mock/exchange-flows";
import {
  calculateExchangePressureScore,
  calculateMarketRiskScore,
  calculateStablecoinHealthScore,
  calculateWhaleActivityScore,
} from "@/lib/scoring/risk-score";
import { formatUsdCompact, formatRelativeTime, formatPercent } from "@/lib/utils/format";
import { TokenAvatar } from "@/components/common/TokenAvatar";
import { useWatchlistStore } from "@/lib/stores/watchlist";
import { useAlertsStore } from "@/lib/stores/alerts";

export default function OverviewPage() {
  const market = useGlobalMarket();
  const markets = useMarkets(100);
  const stables = useStablecoins();
  const watchlist = useWatchlistStore((s) => s.items);
  const alerts = useAlertsStore((s) => s.items);

  const whaleScore = React.useMemo(
    () => calculateWhaleActivityScore(MOCK_WHALE_TRANSACTIONS.slice(0, 30)),
    [],
  );
  const pressureScore = React.useMemo(
    () => calculateExchangePressureScore(MOCK_EXCHANGE_FLOWS_24H),
    [],
  );
  const stableScore = React.useMemo(
    () => calculateStablecoinHealthScore(stables.data),
    [stables.data],
  );
  const riskScore = React.useMemo(
    () =>
      calculateMarketRiskScore({
        btcChange24h: market.btcChange ?? 0,
        ethChange24h: market.ethChange ?? 0,
        whaleScore: whaleScore.score,
        exchangePressureScore: pressureScore.score,
        stablecoinHealthScore: stableScore.score,
        volumeChange24h: market.market_cap_change_percentage_24h_usd ?? 0,
      }),
    [market, whaleScore, pressureScore, stableScore],
  );

  const btcSparkline = React.useMemo(() => {
    const btc = markets.data.find((m) => m.id === "bitcoin");
    return btc?.sparkline_in_7d?.price ?? [];
  }, [markets.data]);

  const ethSparkline = React.useMemo(() => {
    const eth = markets.data.find((m) => m.id === "ethereum");
    return eth?.sparkline_in_7d?.price ?? [];
  }, [markets.data]);

  const topGainers = React.useMemo(
    () =>
      [...markets.data]
        .sort(
          (a, b) =>
            (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0),
        )
        .slice(0, 5),
    [markets.data],
  );

  const topLosers = React.useMemo(
    () =>
      [...markets.data]
        .sort(
          (a, b) =>
            (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0),
        )
        .slice(0, 5),
    [markets.data],
  );

  const flowSeries = React.useMemo(
    () =>
      aggregateFlowByTime(MOCK_EXCHANGE_FLOWS_24H).map((p) => ({
        label: new Date(p.timestamp).getHours() + "h",
        inflow: p.inflow,
        outflow: p.outflow,
        net: p.outflow - p.inflow,
      })),
    [],
  );

  const whaleSeries = React.useMemo(() => {
    const byHour = new Map<number, number>();
    for (const t of MOCK_WHALE_TRANSACTIONS) {
      const h = new Date(t.timestamp).getHours();
      byHour.set(h, (byHour.get(h) ?? 0) + t.usdValue);
    }
    return Array.from({ length: 24 }, (_, i) => ({
      label: `${i}h`,
      value: byHour.get(i) ?? 0,
    }));
  }, []);

  const isFallback = market.isFallback || markets.isFallback || stables.isFallback;

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<LayoutDashboard className="h-5 w-5" />}
        title="Intelligence Overview"
        description={
          <span>
            Last updated{" "}
            {market.lastUpdated ? formatRelativeTime(market.lastUpdated) : "just now"} · Global
            market snapshot, whale signals, and exchange pressure.
          </span>
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            <LiveBadge isFallback={isFallback} />
            <Button variant="outline" size="sm" onClick={() => market.refresh()}>
              <Activity className="h-3.5 w-3.5" /> Refresh
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="BTC Price"
          value={market.btcPrice ? formatUsdCompact(market.btcPrice) : "—"}
          icon={<Bitcoin className="h-4 w-4" />}
          trend={market.btcChange ?? undefined}
          hint="Spot price"
          loading={market.loading && market.btcPrice === null}
        />
        <StatCard
          label="ETH Price"
          value={market.ethPrice ? formatUsdCompact(market.ethPrice) : "—"}
          icon={<Sparkles className="h-4 w-4" />}
          trend={market.ethChange ?? undefined}
          hint="Spot price"
          loading={market.loading && market.ethPrice === null}
        />
        <StatCard
          label="Market Cap"
          value={formatUsdCompact(market.marketCap)}
          icon={<Coins className="h-4 w-4" />}
          trend={market.market_cap_change_percentage_24h_usd}
          hint="Total"
          loading={market.loading}
        />
        <StatCard
          label="24h Volume"
          value={formatUsdCompact(market.volume)}
          icon={<TrendingUp className="h-4 w-4" />}
          hint={`BTC dominance ${formatPercent(market.btc_dominance, 1)}`}
          loading={market.loading}
        />
        <StatCard
          label="Market Risk"
          value={Math.round(riskScore.score)}
          icon={<ShieldHalf className="h-4 w-4" />}
          hint={<span className="text-foreground">{riskScore.label}</span>}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Whale Activity (24h)"
          description="Hourly aggregated USD volume from simulated whale feed"
          right={<Badge variant="primary">Simulated</Badge>}
          className="lg:col-span-2"
        >
          <AreaTrend
            data={whaleSeries}
            unit="currency"
            color="var(--primary)"
            primaryLabel="Whale USD"
            height={240}
          />
        </ChartCard>
        <ChartCard
          title="Exchange Netflow"
          description="Combined exchanges, last 24h"
        >
          <InflowOutflowChart data={flowSeries} height={240} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <ScoreGauge title="Whale Activity Score" result={whaleScore} />
        <ScoreGauge title="Exchange Pressure" result={pressureScore} />
        <ScoreGauge title="Stablecoin Health" result={stableScore} />
        <ScoreGauge title="Market Risk" result={riskScore} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <ChartCard
          title="BTC trend"
          description="7d sparkline"
          contentClassName="pt-0"
        >
          <AreaTrend
            data={btcSparkline.map((v, i) => ({ label: `${i}`, value: v }))}
            unit="currency"
            height={180}
            color="var(--warning)"
            primaryLabel="BTC"
          />
        </ChartCard>
        <ChartCard
          title="ETH trend"
          description="7d sparkline"
          contentClassName="pt-0"
        >
          <AreaTrend
            data={ethSparkline.map((v, i) => ({ label: `${i}`, value: v }))}
            unit="currency"
            height={180}
            color="var(--info)"
            primaryLabel="ETH"
          />
        </ChartCard>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top movers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <MoverList title="Gainers" coins={topGainers} positive />
            <MoverList title="Losers" coins={topLosers} positive={false} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm">Market heatmap</CardTitle>
          <Badge variant="outline">Top 24 by Mcap</Badge>
        </CardHeader>
        <CardContent>
          <MarketHeatmap coins={markets.data} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Waves className="h-4 w-4" /> Recent whale alerts
            </CardTitle>
            <Link href="/whale-tracker" className="text-xs text-primary hover:underline">
              View all →
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <WhaleTransactionTable transactions={MOCK_WHALE_TRANSACTIONS} limit={6} compact />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Bell className="h-4 w-4" /> Watchlist preview
            </CardTitle>
            <Link href="/watchlist" className="text-xs text-primary hover:underline">
              Manage →
            </Link>
          </CardHeader>
          <CardContent>
            {watchlist.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                Add tokens from the Market page to populate your watchlist.
              </div>
            ) : (
              <ul className="space-y-2">
                {watchlist.slice(0, 5).map((w) => {
                  const coin = markets.data.find((m) => m.id === w.id);
                  return (
                    <li
                      key={w.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <TokenAvatar symbol={w.symbol} image={w.image} size={18} />
                        <span className="font-medium">{w.symbol.toUpperCase()}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="tabular-nums">{coin ? formatUsdCompact(coin.current_price) : "—"}</span>
                        {coin ? <PriceChange value={coin.price_change_percentage_24h} /> : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm">Recent alerts</CardTitle>
          <Link href="/alerts" className="text-xs text-primary hover:underline">
            Open alert center →
          </Link>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
              No alerts yet. Generate test alerts from the alert center.
            </div>
          ) : (
            <ul className="space-y-2">
              {alerts.slice(0, 5).map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm"
                >
                  <div>
                    <div className="font-medium">{a.title}</div>
                    <div className="text-xs text-muted-foreground">{a.description}</div>
                  </div>
                  <Badge variant={a.severity === "critical" ? "danger" : a.severity === "warning" ? "warning" : "info"}>
                    {a.severity}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MoverList({
  title,
  coins,
  positive,
}: {
  title: string;
  coins: ReturnType<typeof useMarkets>["data"];
  positive: boolean;
}) {
  return (
    <div>
      <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">{title}</div>
      <ul className="space-y-1.5">
        {coins.map((c) => (
          <li key={c.id} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 truncate">
              <TokenAvatar symbol={c.symbol} image={c.image} size={18} />
              <span className="font-medium uppercase">{c.symbol}</span>
              <span className="truncate text-xs text-muted-foreground">{c.name}</span>
            </div>
            <PriceChange value={c.price_change_percentage_24h} className={positive ? "text-success" : "text-danger"} />
          </li>
        ))}
      </ul>
    </div>
  );
}
