"use client";
import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, Waves } from "lucide-react";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartCard } from "@/components/charts/ChartCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { InflowOutflowChart, NetflowChart } from "@/components/charts/InflowOutflowChart";
import { StatCard } from "@/components/common/StatCard";
import { ScoreGauge } from "@/components/dashboard/ScoreGauge";
import {
  MOCK_EXCHANGE_FLOWS_24H,
  MOCK_EXCHANGE_FLOWS_7D,
  MOCK_EXCHANGE_FLOWS_30D,
  aggregateFlowByExchange,
  aggregateFlowByTime,
  aggregateFlowByToken,
} from "@/lib/mock/exchange-flows";
import { calculateExchangePressureScore } from "@/lib/scoring/risk-score";
import { formatUsdCompact } from "@/lib/utils/format";

const TIME_OPTIONS = [
  { value: "24h", label: "Last 24h" },
  { value: "7d", label: "Last 7d" },
  { value: "30d", label: "Last 30d" },
];

const TOKENS = ["all", "BTC", "ETH", "USDT", "USDC", "SOL", "BNB"];
const EXCHANGES = [
  "all",
  "Binance",
  "Coinbase",
  "OKX",
  "Bybit",
  "Kraken",
  "KuCoin",
  "Bitfinex",
];

export default function ExchangeFlowsPage() {
  const [range, setRange] = React.useState("24h");
  const [exchange, setExchange] = React.useState("all");
  const [token, setToken] = React.useState("all");

  const source = range === "7d" ? MOCK_EXCHANGE_FLOWS_7D : range === "30d" ? MOCK_EXCHANGE_FLOWS_30D : MOCK_EXCHANGE_FLOWS_24H;
  const filtered = React.useMemo(
    () =>
      source.filter(
        (p) => (exchange === "all" || p.exchange === exchange) && (token === "all" || p.token === token),
      ),
    [source, exchange, token],
  );

  const byTime = React.useMemo(() => {
    return aggregateFlowByTime(filtered).map((p) => ({
      label: new Date(p.timestamp).toLocaleString(undefined, {
        month: range === "30d" ? "short" : undefined,
        day: range !== "24h" ? "numeric" : undefined,
        hour: "numeric",
      }),
      inflow: p.inflow,
      outflow: p.outflow,
      net: p.outflow - p.inflow,
    }));
  }, [filtered, range]);

  const byExchange = React.useMemo(() => aggregateFlowByExchange(filtered), [filtered]);
  const byToken = React.useMemo(() => aggregateFlowByToken(filtered), [filtered]);

  const totalIn = filtered.reduce((acc, p) => acc + p.inflowUsd, 0);
  const totalOut = filtered.reduce((acc, p) => acc + p.outflowUsd, 0);
  const net = totalOut - totalIn;

  const pressure = React.useMemo(() => calculateExchangePressureScore(filtered), [filtered]);

  const largestInflow = byExchange.sort((a, b) => b.inflow - a.inflow)[0];
  const largestOutflow = [...byExchange].sort((a, b) => b.outflow - a.outflow)[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<Waves className="h-5 w-5" />}
        title="Exchange Flows"
        description="Simulated centralized exchange inflow & outflow intelligence"
        action={<Badge variant="primary">Simulated</Badge>}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Filters</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIME_OPTIONS.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={exchange} onValueChange={setExchange}>
            <SelectTrigger>
              <SelectValue placeholder="Exchange" />
            </SelectTrigger>
            <SelectContent>
              {EXCHANGES.map((e) => (
                <SelectItem key={e} value={e}>
                  {e === "all" ? "All exchanges" : e}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={token} onValueChange={setToken}>
            <SelectTrigger>
              <SelectValue placeholder="Token" />
            </SelectTrigger>
            <SelectContent>
              {TOKENS.map((t) => (
                <SelectItem key={t} value={t}>
                  {t === "all" ? "All tokens" : t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Total Inflow"
          value={formatUsdCompact(totalIn)}
          icon={<ArrowDownLeft className="h-4 w-4" />}
          hint="Into exchanges"
        />
        <StatCard
          label="Total Outflow"
          value={formatUsdCompact(totalOut)}
          icon={<ArrowUpRight className="h-4 w-4" />}
          hint="Out of exchanges"
        />
        <StatCard
          label="Net Flow"
          value={formatUsdCompact(net)}
          trend={Math.sign(net) * Math.min(100, Math.abs(net) / Math.max(1, totalIn + totalOut) * 100)}
          hint={net >= 0 ? "Net outflow (bullish)" : "Net inflow (bearish)"}
        />
        <StatCard
          label="Pressure Score"
          value={Math.round(pressure.score)}
          hint={pressure.label}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Inflow vs Outflow"
          description={`Combined exchanges · ${range}`}
          className="lg:col-span-2"
        >
          <InflowOutflowChart data={byTime} height={260} />
        </ChartCard>
        <ScoreGauge title="Exchange Pressure" result={pressure} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Net flow over time" description={`Outflow − Inflow · ${range}`} className="lg:col-span-2">
          <NetflowChart data={byTime} height={220} />
        </ChartCard>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Flow interpretation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              High exchange <span className="text-danger font-medium">deposits</span> may indicate sellers preparing to liquidate.
            </p>
            <p>
              High exchange <span className="text-success font-medium">withdrawals</span> can signal long-term accumulation off-exchange.
            </p>
            <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
              <div className="text-muted-foreground">Largest deposit warning</div>
              {largestInflow ? (
                <div className="mt-1">
                  <span className="font-medium">{largestInflow.exchange}</span> · {formatUsdCompact(largestInflow.inflow)} inflow
                </div>
              ) : null}
            </div>
            <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
              <div className="text-muted-foreground">Largest withdrawal bullish signal</div>
              {largestOutflow ? (
                <div className="mt-1">
                  <span className="font-medium">{largestOutflow.exchange}</span> · {formatUsdCompact(largestOutflow.outflow)} outflow
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Exchange leaderboard</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left">Exchange</th>
                    <th className="px-3 py-2 text-right">Inflow</th>
                    <th className="px-3 py-2 text-right">Outflow</th>
                    <th className="px-3 py-2 text-right">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {byExchange
                    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net))
                    .map((row) => (
                      <tr key={row.exchange} className="border-t border-border/60">
                        <td className="px-3 py-2 font-medium">{row.exchange}</td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {formatUsdCompact(row.inflow)}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {formatUsdCompact(row.outflow)}
                        </td>
                        <td
                          className={`px-3 py-2 text-right tabular-nums ${
                            row.net >= 0 ? "text-success" : "text-danger"
                          }`}
                        >
                          {formatUsdCompact(row.net)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Token flow by exchange</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {byToken
              .sort((a, b) => Math.abs(b.net) - Math.abs(a.net))
              .map((t) => {
                const max = Math.max(...byToken.map((x) => Math.abs(x.net)));
                const pct = max ? (Math.abs(t.net) / max) * 100 : 0;
                return (
                  <div key={t.token} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{t.token}</span>
                      <span className={t.net >= 0 ? "text-success" : "text-danger"}>
                        {formatUsdCompact(t.net)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${t.net >= 0 ? "bg-success" : "bg-danger"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
