"use client";
import * as React from "react";
import { Copy, Download, FileBarChart2 } from "lucide-react";
import { toast } from "sonner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGlobalMarket } from "@/lib/data/useGlobalMarket";
import { useMarkets } from "@/lib/data/useMarkets";
import { useStablecoins } from "@/lib/data/useStablecoins";
import { useWatchlistStore } from "@/lib/stores/watchlist";
import { MOCK_WHALE_TRANSACTIONS } from "@/lib/mock/whale-data";
import { MOCK_EXCHANGE_FLOWS_24H } from "@/lib/mock/exchange-flows";
import {
  calculateExchangePressureScore,
  calculateMarketRiskScore,
  calculateStablecoinHealthScore,
  calculateWhaleActivityScore,
} from "@/lib/scoring/risk-score";
import { formatPercent, formatUsdCompact } from "@/lib/utils/format";

interface ReportShape {
  generatedAt: string;
  summary: string;
  marketSummary: Record<string, string | number>;
  whaleActivity: Record<string, string | number>;
  exchangePressure: Record<string, string | number>;
  stablecoinHealth: Record<string, string | number>;
  topRiskSignals: string[];
  watchlistSummary: { symbol: string; price: number; change24h: number }[];
  suggestedFocus: string[];
  disclaimer: string;
}

export default function ReportsPage() {
  const market = useGlobalMarket();
  const markets = useMarkets(100);
  const stables = useStablecoins();
  const watchlist = useWatchlistStore((s) => s.items);

  const report: ReportShape = React.useMemo(() => {
    const whaleScore = calculateWhaleActivityScore(MOCK_WHALE_TRANSACTIONS.slice(0, 40));
    const pressure = calculateExchangePressureScore(MOCK_EXCHANGE_FLOWS_24H);
    const stableHealth = calculateStablecoinHealthScore(stables.data);
    const risk = calculateMarketRiskScore({
      btcChange24h: market.btcChange ?? 0,
      ethChange24h: market.ethChange ?? 0,
      whaleScore: whaleScore.score,
      exchangePressureScore: pressure.score,
      stablecoinHealthScore: stableHealth.score,
      volumeChange24h: market.market_cap_change_percentage_24h_usd ?? 0,
    });
    const topGainers = [...markets.data]
      .sort((a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0))
      .slice(0, 3)
      .map((c) => `${c.symbol.toUpperCase()} ${formatPercent(c.price_change_percentage_24h)}`);
    const topLosers = [...markets.data]
      .sort((a, b) => (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0))
      .slice(0, 3)
      .map((c) => `${c.symbol.toUpperCase()} ${formatPercent(c.price_change_percentage_24h)}`);

    const riskSignals: string[] = [];
    if (risk.score > 60) riskSignals.push(`Market risk ${risk.label} (${Math.round(risk.score)}/100)`);
    if (pressure.score > 60) riskSignals.push(`Elevated exchange sell pressure: ${pressure.label}`);
    if (stableHealth.score < 70) riskSignals.push(`Stablecoin health degraded: ${stableHealth.label}`);
    if (whaleScore.score > 50) riskSignals.push(`Whale activity elevated: ${whaleScore.label}`);
    if (Math.abs(market.btcChange ?? 0) > 4)
      riskSignals.push(`BTC volatility spike at ${formatPercent(market.btcChange)}`);
    if (Math.abs(market.ethChange ?? 0) > 4)
      riskSignals.push(`ETH volatility spike at ${formatPercent(market.ethChange)}`);
    if (riskSignals.length === 0) riskSignals.push("Markets calm, no major risk signals.");

    const suggestedFocus = [
      pressure.score > 55
        ? "Monitor large exchange deposits for distribution patterns."
        : "Continue tracking accumulation via exchange withdrawals.",
      stableHealth.score < 80
        ? "Watch stablecoin peg corridor closely; rotate to stronger pegs if needed."
        : "Stablecoin liquidity nominal, no rebalance required.",
      whaleScore.score > 40
        ? "Cross-reference whale flows with top movers on the market page."
        : "Whale flows quiet — verify with public on-chain dashboards if necessary.",
      "Review watchlist daily P&L and adjust target prices in the Watchlist page.",
    ];

    const watchlistSummary = watchlist.map((w) => {
      const c = markets.data.find((m) => m.id === w.id);
      return {
        symbol: w.symbol.toUpperCase(),
        price: c?.current_price ?? 0,
        change24h: c?.price_change_percentage_24h ?? 0,
      };
    });

    const summary = `Market risk ${risk.label} (${Math.round(risk.score)}/100). Top gainers: ${topGainers.join(", ") || "—"}. Top losers: ${topLosers.join(", ") || "—"}.`;

    return {
      generatedAt: new Date().toISOString(),
      summary,
      marketSummary: {
        "Total market cap": formatUsdCompact(market.marketCap),
        "24h volume": formatUsdCompact(market.volume),
        "BTC dominance": formatPercent(market.btc_dominance, 1),
        "ETH dominance": formatPercent(market.eth_dominance, 1),
        "BTC 24h": formatPercent(market.btcChange ?? 0),
        "ETH 24h": formatPercent(market.ethChange ?? 0),
      },
      whaleActivity: {
        Score: `${Math.round(whaleScore.score)}/100`,
        Label: whaleScore.label,
        Detail: whaleScore.explanation,
      },
      exchangePressure: {
        Score: `${Math.round(pressure.score)}/100`,
        Label: pressure.label,
        Detail: pressure.explanation,
      },
      stablecoinHealth: {
        Score: `${Math.round(stableHealth.score)}/100`,
        Label: stableHealth.label,
        Detail: stableHealth.explanation,
      },
      topRiskSignals: riskSignals,
      watchlistSummary,
      suggestedFocus,
      disclaimer:
        "This dashboard is for educational and research purposes only. Not financial advice.",
    };
  }, [market, markets.data, stables.data, watchlist]);

  const markdown = React.useMemo(() => buildMarkdown(report), [report]);
  const json = React.useMemo(() => JSON.stringify(report, null, 2), [report]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      toast.success("Report copied to clipboard");
    } catch {
      toast.error("Clipboard unavailable");
    }
  };

  const download = (kind: "md" | "json") => {
    const blob = new Blob([kind === "md" ? markdown : json], {
      type: kind === "md" ? "text/markdown" : "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `crypto-intelligence-${new Date().toISOString().slice(0, 10)}.${kind}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<FileBarChart2 className="h-5 w-5" />}
        title="Daily Crypto Intelligence Report"
        description={`Generated ${new Date(report.generatedAt).toLocaleString()}`}
        action={
          <div className="flex items-center gap-2">
            <Badge variant="primary">{report.summary.split(".")[0]}.</Badge>
            <Button variant="outline" size="sm" onClick={copy}>
              <Copy className="h-3.5 w-3.5" /> Copy
            </Button>
            <Button variant="outline" size="sm" onClick={() => download("md")}>
              <Download className="h-3.5 w-3.5" /> Markdown
            </Button>
            <Button variant="outline" size="sm" onClick={() => download("json")}>
              <Download className="h-3.5 w-3.5" /> JSON
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="preview">
        <TabsList>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="markdown">Markdown</TabsTrigger>
          <TabsTrigger value="json">JSON</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SectionCard title="Market summary" data={report.marketSummary} />
            <SectionCard title="Whale activity" data={report.whaleActivity} />
            <SectionCard title="Exchange pressure" data={report.exchangePressure} />
            <SectionCard title="Stablecoin health" data={report.stablecoinHealth} />
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Top risk signals</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {report.topRiskSignals.map((s, i) => (
                    <li key={i} className="rounded-lg border border-border bg-muted/30 px-3 py-2">
                      • {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Watchlist summary</CardTitle>
              </CardHeader>
              <CardContent>
                {report.watchlistSummary.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No tokens in watchlist.</div>
                ) : (
                  <ul className="space-y-1.5 text-sm">
                    {report.watchlistSummary.map((w) => (
                      <li key={w.symbol} className="flex justify-between">
                        <span>{w.symbol}</span>
                        <span className="tabular-nums">
                          ${w.price.toLocaleString(undefined, { maximumFractionDigits: 4 })} ·{" "}
                          <span
                            className={
                              w.change24h >= 0 ? "text-success" : "text-danger"
                            }
                          >
                            {w.change24h >= 0 ? "+" : ""}
                            {w.change24h.toFixed(2)}%
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-sm">Suggested focus</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {report.suggestedFocus.map((s, i) => (
                    <li key={i} className="rounded-lg border border-border bg-muted/30 px-3 py-2">
                      • {s}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs italic text-muted-foreground">
                  {report.disclaimer}
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="markdown">
          <Card>
            <CardContent className="p-0">
              <pre className="scrollbar-thin max-h-[60vh] overflow-auto rounded-xl border border-border bg-card/60 p-4 text-xs">
                {markdown}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="json">
          <Card>
            <CardContent className="p-0">
              <pre className="scrollbar-thin max-h-[60vh] overflow-auto rounded-xl border border-border bg-card/60 p-4 text-xs">
                {json}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SectionCard({
  title,
  data,
}: {
  title: string;
  data: Record<string, string | number>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {Object.entries(data).map(([k, v]) => (
            <div key={k} className="rounded-lg border border-border bg-muted/30 px-3 py-2">
              <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {k}
              </dt>
              <dd className="mt-0.5 font-medium">{String(v)}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

function buildMarkdown(r: ReportShape): string {
  const sections = (title: string, obj: Record<string, string | number>) => {
    const rows = Object.entries(obj).map(([k, v]) => `- **${k}**: ${v}`);
    return `### ${title}\n${rows.join("\n")}`;
  };

  return [
    `# Daily Crypto Intelligence Report`,
    `Generated at ${new Date(r.generatedAt).toLocaleString()}`,
    ``,
    `> ${r.summary}`,
    ``,
    sections("Market Summary", r.marketSummary),
    ``,
    sections("Whale Activity", r.whaleActivity),
    ``,
    sections("Exchange Pressure", r.exchangePressure),
    ``,
    sections("Stablecoin Health", r.stablecoinHealth),
    ``,
    `### Top Risk Signals`,
    ...r.topRiskSignals.map((s) => `- ${s}`),
    ``,
    `### Watchlist`,
    r.watchlistSummary.length
      ? r.watchlistSummary
          .map((w) => `- ${w.symbol}: $${w.price.toFixed(4)} (${w.change24h.toFixed(2)}%)`)
          .join("\n")
      : "- (empty)",
    ``,
    `### Suggested Focus`,
    ...r.suggestedFocus.map((s) => `- ${s}`),
    ``,
    `---`,
    `_${r.disclaimer}_`,
    ``,
  ].join("\n");
}
