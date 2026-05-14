"use client";
import * as React from "react";
import { CheckCircle2, Moon, RotateCw, Settings as SettingsIcon, Sun, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useSettingsStore } from "@/lib/stores/settings";
import { useAlertsStore } from "@/lib/stores/alerts";
import { useWatchlistStore } from "@/lib/stores/watchlist";
import { useTheme } from "@/components/providers/ThemeProvider";
import { pingCoinGecko } from "@/lib/api/coingecko";
import { pingDefiLlama } from "@/lib/api/defillama";
import { pingBinance } from "@/lib/api/binance";
import type { RefreshInterval } from "@/lib/types";

const REFRESH_OPTIONS: { value: RefreshInterval; label: string }[] = [
  { value: "manual", label: "Manual only" },
  { value: "30s", label: "Every 30 seconds" },
  { value: "1m", label: "Every minute" },
  { value: "5m", label: "Every 5 minutes" },
];

interface ApiState {
  coingecko: "loading" | "ok" | "down";
  defillama: "loading" | "ok" | "down";
  binance: "loading" | "ok" | "down";
}

export default function SettingsPage() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const refreshInterval = useSettingsStore((s) => s.refreshInterval);
  const setRefreshInterval = useSettingsStore((s) => s.setRefreshInterval);
  const dataMode = useSettingsStore((s) => s.dataMode);
  const setDataMode = useSettingsStore((s) => s.setDataMode);
  const resetSettings = useSettingsStore((s) => s.reset);

  const resetAlerts = useAlertsStore((s) => s.reset);
  const clearWatchlist = useWatchlistStore((s) => s.clear);

  const { resolvedTheme } = useTheme();

  const [apiStatus, setApiStatus] = React.useState<ApiState>({
    coingecko: "loading",
    defillama: "loading",
    binance: "loading",
  });

  const refreshStatus = React.useCallback(async () => {
    setApiStatus({ coingecko: "loading", defillama: "loading", binance: "loading" });
    const [c, d, b] = await Promise.all([pingCoinGecko(), pingDefiLlama(), pingBinance()]);
    setApiStatus({
      coingecko: c ? "ok" : "down",
      defillama: d ? "ok" : "down",
      binance: b ? "ok" : "down",
    });
  }, []);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshStatus();
  }, [refreshStatus]);

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<SettingsIcon className="h-5 w-5" />}
        title="Settings"
        description="Configure theme, data mode, refresh cadence, and inspect API status"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Appearance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Theme</Label>
              <div className="mt-2 flex gap-2">
                {(["dark", "light", "system"] as const).map((mode) => (
                  <Button
                    key={mode}
                    variant={theme === mode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme(mode)}
                  >
                    {mode === "light" ? (
                      <Sun className="h-4 w-4" />
                    ) : mode === "dark" ? (
                      <Moon className="h-4 w-4" />
                    ) : null}
                    <span className="capitalize">{mode}</span>
                  </Button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Current resolved theme: <span className="font-medium">{resolvedTheme}</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="dataMode" className="flex flex-col gap-1">
                <span>Live data</span>
                <span className="text-xs font-normal text-muted-foreground">
                  Disable to use demo data for offline review
                </span>
              </Label>
              <Switch
                id="dataMode"
                checked={dataMode === "live"}
                onCheckedChange={(c) => setDataMode(c ? "live" : "demo")}
              />
            </div>
            <div>
              <Label htmlFor="refresh">Auto refresh</Label>
              <Select value={refreshInterval} onValueChange={(v) => setRefreshInterval(v as RefreshInterval)}>
                <SelectTrigger id="refresh" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REFRESH_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm">API status</CardTitle>
          <Button variant="outline" size="sm" onClick={refreshStatus}>
            <RotateCw className="h-3.5 w-3.5" /> Recheck
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <ApiTile name="CoinGecko" status={apiStatus.coingecko} url="https://www.coingecko.com/" />
          <ApiTile name="DefiLlama" status={apiStatus.defillama} url="https://defillama.com/" />
          <ApiTile name="Binance" status={apiStatus.binance} url="https://www.binance.com/" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Local data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Watchlist, alert settings, and preferences are stored in your browser. You can reset each independently.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                resetSettings();
                toast.success("Settings reset");
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Reset settings
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                resetAlerts();
                toast.success("Alert history cleared");
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear alert history
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                clearWatchlist();
                toast.success("Watchlist cleared");
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear watchlist
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">About</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            CryptoWhale Intelligence Terminal is an educational dashboard combining whale, exchange flow, stablecoin and market data.
          </p>
          <p>
            Data sources include CoinGecko, DefiLlama and Binance public APIs. When live data is unavailable, the dashboard falls back to simulated values so the UI never breaks.
          </p>
          <p className="text-xs italic">Not financial advice.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function ApiTile({
  name,
  status,
  url,
}: {
  name: string;
  status: "loading" | "ok" | "down";
  url: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">{name}</div>
        {status === "loading" ? (
          <Badge variant="outline">Checking…</Badge>
        ) : status === "ok" ? (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3 w-3" /> Up
          </Badge>
        ) : (
          <Badge variant="danger" className="gap-1">
            <XCircle className="h-3 w-3" /> Down
          </Badge>
        )}
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-block text-xs text-muted-foreground hover:text-primary"
      >
        {url}
      </a>
    </div>
  );
}
