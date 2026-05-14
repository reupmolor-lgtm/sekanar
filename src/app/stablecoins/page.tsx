"use client";
import * as React from "react";
import { ShieldHalf } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LiveBadge } from "@/components/common/FallbackBadge";
import { StatCard } from "@/components/common/StatCard";
import { ScoreGauge } from "@/components/dashboard/ScoreGauge";
import { StablecoinPegTable } from "@/components/dashboard/StablecoinPegTable";
import { ChartCard } from "@/components/charts/ChartCard";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { useStablecoins } from "@/lib/data/useStablecoins";
import { calculateStablecoinHealthScore } from "@/lib/scoring/risk-score";
import { STABLECOIN_SUPPLY_HISTORY } from "@/lib/mock/stablecoins";
import { formatPercent, formatUsdCompact } from "@/lib/utils/format";

const COLORS = ["#818cf8", "#22c55e", "#38bdf8", "#f59e0b", "#ec4899", "#a855f7"];

export default function StablecoinsPage() {
  const stables = useStablecoins();
  const health = React.useMemo(
    () => calculateStablecoinHealthScore(stables.data),
    [stables.data],
  );

  const dominance = stables.data.map((s, i) => ({ name: s.symbol, value: s.marketCap, fill: COLORS[i % COLORS.length] }));
  const totalCap = stables.data.reduce((acc, s) => acc + s.marketCap, 0);
  const worst = stables.data.reduce((acc, s) => (Math.abs(s.pegDeviation) > Math.abs(acc.pegDeviation) ? s : acc), stables.data[0] ?? { pegDeviation: 0, symbol: "" });

  const supplyHistory = STABLECOIN_SUPPLY_HISTORY.map((p) => ({
    label: new Date(p.timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    value: p.USDT,
    secondary: p.USDC,
  }));

  const supplyChange = (() => {
    const first = STABLECOIN_SUPPLY_HISTORY[0];
    const last = STABLECOIN_SUPPLY_HISTORY[STABLECOIN_SUPPLY_HISTORY.length - 1];
    return {
      USDT: ((last.USDT - first.USDT) / first.USDT) * 100,
      USDC: ((last.USDC - first.USDC) / first.USDC) * 100,
      DAI: ((last.DAI - first.DAI) / first.DAI) * 100,
    };
  })();

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<ShieldHalf className="h-5 w-5" />}
        title="Stablecoin Monitor"
        description="Peg health, supply distribution and depeg risk for major stablecoins"
        action={<LiveBadge isFallback={stables.isFallback} />}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Tracked supply" value={formatUsdCompact(totalCap)} hint="Sum across tracked stables" />
        <StatCard label="Health Score" value={Math.round(health.score)} hint={health.label} />
        <StatCard
          label="Worst peg"
          value={`${worst?.symbol ?? "—"}`}
          hint={worst ? formatPercent(worst.pegDeviation * 100) : "—"}
        />
        <StatCard
          label="USDT 30d change"
          value={formatPercent(supplyChange.USDT)}
          hint="Simulated history"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Stablecoin peg monitor</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <StablecoinPegTable data={stables.data} />
          </CardContent>
        </Card>
        <ScoreGauge title="Stablecoin Health" result={health} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Stablecoin supply history (30d)"
          description="Simulated supply trend for USDT and USDC"
          className="lg:col-span-2"
        >
          <AreaTrend
            data={supplyHistory}
            showSecondary
            unit="currency"
            primaryLabel="USDT"
            secondaryLabel="USDC"
            color="var(--info)"
            secondaryColor="var(--primary)"
            height={240}
          />
        </ChartCard>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Dominance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Tooltip
                  contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }}
                  formatter={(v) => formatUsdCompact(Number(v ?? 0))}
                />
                <Pie data={dominance} dataKey="value" nameKey="name" innerRadius={48} outerRadius={84} paddingAngle={2}>
                  {dominance.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <ul className="mt-2 space-y-1 text-xs">
              {dominance.map((d) => (
                <li key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: d.fill }} />
                    {d.name}
                  </span>
                  <span className="tabular-nums text-muted-foreground">
                    {((d.value / Math.max(1, totalCap)) * 100).toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Depeg alert simulation</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {stables.data.map((s) => (
            <div key={s.id} className="rounded-xl border border-border bg-card/60 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{s.symbol}</span>
                  <Badge
                    variant={
                      s.status === "Healthy"
                        ? "success"
                        : s.status === "Watch"
                          ? "warning"
                          : "danger"
                    }
                  >
                    {s.status}
                  </Badge>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  {formatPercent(s.pegDeviation * 100)}
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {s.status === "Healthy"
                  ? "Trading within nominal peg corridor."
                  : s.status === "Watch"
                    ? "Mild peg drift detected. Continue monitoring."
                    : "Significant peg deviation. Possible liquidity stress."}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
