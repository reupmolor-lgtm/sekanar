"use client";
import * as React from "react";
import { Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Badge } from "@/components/ui/badge";
import { ChartCard } from "@/components/charts/ChartCard";
import { AreaTrend } from "@/components/charts/AreaTrend";
import { WhaleTransactionTable } from "@/components/dashboard/WhaleTransactionTable";
import { MOCK_WHALE_TRANSACTIONS } from "@/lib/mock/whale-data";
import { Whale } from "@/components/icons";
import type { Chain, Severity, WhaleTxType } from "@/lib/types";

const CHAINS: Chain[] = ["Ethereum", "Bitcoin", "Tron", "BSC", "Solana", "Polygon", "Arbitrum", "Optimism"];
const TYPES: WhaleTxType[] = [
  "exchange_deposit",
  "exchange_withdrawal",
  "unknown_wallet",
  "bridge_transfer",
  "stablecoin_mint",
  "stablecoin_burn",
];
const SEVERITIES: Severity[] = ["low", "medium", "high", "critical"];
const TIME_RANGES = [
  { value: "6h", label: "Last 6 hours" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "all", label: "All time" },
];

const TIME_MS: Record<string, number> = {
  "6h": 6 * 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  all: Number.POSITIVE_INFINITY,
};

export default function WhaleTrackerPage() {
  const [chain, setChain] = React.useState<string>("all");
  const [token, setToken] = React.useState<string>("all");
  const [txType, setTxType] = React.useState<string>("all");
  const [severity, setSeverity] = React.useState<string>("all");
  const [minUsd, setMinUsd] = React.useState<string>("");
  const [search, setSearch] = React.useState("");
  const [timeRange, setTimeRange] = React.useState("24h");

  const tokens = React.useMemo(
    () => Array.from(new Set(MOCK_WHALE_TRANSACTIONS.map((t) => t.token))).sort(),
    [],
  );

  const filtered = React.useMemo(() => {
    const min = Number(minUsd) || 0;
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    const window = TIME_MS[timeRange] ?? Infinity;
    return MOCK_WHALE_TRANSACTIONS.filter((tx) => {
      if (chain !== "all" && tx.chain !== chain) return false;
      if (token !== "all" && tx.token !== token) return false;
      if (txType !== "all" && tx.type !== txType) return false;
      if (severity !== "all" && tx.severity !== severity) return false;
      if (tx.usdValue < min) return false;
      if (now - +new Date(tx.timestamp) > window) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !tx.hash.toLowerCase().includes(q) &&
          !tx.token.toLowerCase().includes(q) &&
          !tx.fromLabel.toLowerCase().includes(q) &&
          !tx.toLabel.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [chain, token, txType, severity, minUsd, search, timeRange]);

  const timeline = React.useMemo(() => {
    const byHour = new Map<number, number>();
    for (const t of filtered) {
      const d = new Date(t.timestamp);
      const key = d.getDate() * 100 + d.getHours();
      byHour.set(key, (byHour.get(key) ?? 0) + t.usdValue);
    }
    return Array.from(byHour.entries())
      .sort(([a], [b]) => a - b)
      .map(([k, v]) => ({ label: `${k % 100}h`, value: v }));
  }, [filtered]);

  const tokenFlow = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const t of filtered) {
      map.set(t.token, (map.get(t.token) ?? 0) + t.usdValue);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([token, value]) => ({ label: token, value }));
  }, [filtered]);

  const destLabels = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const t of filtered) {
      map.set(t.toLabel, (map.get(t.toLabel) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [filtered]);

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<Whale className="h-5 w-5" />}
        title="Whale Tracker"
        description={`Simulated whale feed · ${filtered.length} transactions matching filters`}
        action={<Badge variant="primary">Simulated whale feed</Badge>}
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Filter className="h-4 w-4" /> Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Select value={chain} onValueChange={setChain}>
            <SelectTrigger>
              <SelectValue placeholder="Chain" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All chains</SelectItem>
              {CHAINS.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={token} onValueChange={setToken}>
            <SelectTrigger>
              <SelectValue placeholder="Token" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All tokens</SelectItem>
              {tokens.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={txType} onValueChange={setTxType}>
            <SelectTrigger>
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={severity} onValueChange={setSeverity}>
            <SelectTrigger>
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All severities</SelectItem>
              {SEVERITIES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="number"
            placeholder="Min USD"
            value={minUsd}
            onChange={(e) => setMinUsd(e.target.value)}
          />
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIME_RANGES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="Search wallet, hash, token…"
            className="col-span-2 sm:col-span-3 lg:col-span-6"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Whale activity timeline"
          description="Hourly aggregated USD volume of matching transactions"
          className="lg:col-span-2"
        >
          <AreaTrend data={timeline} unit="currency" primaryLabel="Whale USD" height={220} />
        </ChartCard>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top destination labels</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {destLabels.length === 0 ? (
              <div className="text-sm text-muted-foreground">No data.</div>
            ) : (
              destLabels.map(([label, count]) => (
                <div key={label} className="flex items-center justify-between text-sm">
                  <span>{label}</span>
                  <Badge variant="outline">{count}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top whale tokens (USD)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {tokenFlow.length === 0 ? (
              <div className="text-sm text-muted-foreground">No data.</div>
            ) : (
              tokenFlow.map((t) => {
                const max = tokenFlow[0].value;
                return (
                  <div key={t.label} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{t.label}</span>
                      <span className="tabular-nums text-xs text-muted-foreground">
                        ${(t.value / 1_000_000).toFixed(1)}M
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(t.value / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Whale transactions</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <WhaleTransactionTable transactions={filtered} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
