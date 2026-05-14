"use client";
import * as React from "react";
import { Bell, BellOff, CheckCheck, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAlertsStore } from "@/lib/stores/alerts";
import type { AlertCategory, AlertSeverity, AlertItem as AlertItemType } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils/format";

const CATEGORY_LABEL: Record<AlertCategory, string> = {
  whale_transfer: "Whale Transfer",
  exchange_deposit: "Exchange Deposit",
  exchange_withdrawal: "Exchange Withdrawal",
  stablecoin_depeg: "Stablecoin Depeg",
  btc_volatility: "BTC Volatility Spike",
  eth_volatility: "ETH Volatility Spike",
  unusual_volume: "Unusual Volume",
};

const CATEGORY_SEVERITY: Record<AlertCategory, AlertSeverity> = {
  whale_transfer: "warning",
  exchange_deposit: "warning",
  exchange_withdrawal: "info",
  stablecoin_depeg: "critical",
  btc_volatility: "warning",
  eth_volatility: "warning",
  unusual_volume: "info",
};

function severityVariant(s: AlertSeverity) {
  return s === "critical" ? "danger" : s === "warning" ? "warning" : "info";
}

export default function AlertsPage() {
  const items = useAlertsStore((s) => s.items);
  const settings = useAlertsStore((s) => s.settings);
  const push = useAlertsStore((s) => s.push);
  const markAllRead = useAlertsStore((s) => s.markAllRead);
  const clear = useAlertsStore((s) => s.clear);
  const updateSettings = useAlertsStore((s) => s.updateSettings);
  const toggleCategory = useAlertsStore((s) => s.toggleCategory);
  const resetSettings = useAlertsStore((s) => s.resetSettings);

  const unread = items.filter((a) => !a.read).length;

  const generateTestAlert = () => {
    const enabled = (Object.entries(settings.enabledCategories) as [AlertCategory, boolean][])
      .filter(([, on]) => on)
      .map(([k]) => k);
    const pool: AlertCategory[] = enabled.length
      ? enabled
      : (Object.keys(CATEGORY_LABEL) as AlertCategory[]);
    const cat = pool[Math.floor(Math.random() * pool.length)];
    const severity = CATEGORY_SEVERITY[cat];
    const id = `alert_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const title = `${CATEGORY_LABEL[cat]} detected`;
    const description = `Simulated ${cat.replace("_", " ")} event surfaced by alert engine.`;
    const item: AlertItemType = {
      id,
      category: cat,
      severity,
      title,
      description,
      timestamp: new Date().toISOString(),
      read: false,
    };
    push(item);
    if (settings.toastEnabled) {
      const fn = severity === "critical" ? toast.error : severity === "warning" ? toast.warning : toast.info;
      fn(title, { description });
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={<Bell className="h-5 w-5" />}
        title="Alert Center"
        description={`${items.length} total alerts · ${unread} unread`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={generateTestAlert}>
              <Plus className="h-3.5 w-3.5" /> Generate test alert
            </Button>
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </Button>
            <Button variant="outline" size="sm" onClick={clear}>
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="feed">
        <TabsList>
          <TabsTrigger value="feed">Feed ({unread})</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="feed">
          {items.length === 0 ? (
            <Card>
              <CardContent className="p-10 text-center text-sm text-muted-foreground">
                <BellOff className="mx-auto mb-3 h-6 w-6" />
                No alerts yet. Generate a test alert to see how the feed behaves.
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-2">
              {items.map((a) => (
                <li
                  key={a.id}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card/60 p-4"
                >
                  <Badge variant={severityVariant(a.severity)} className="capitalize">
                    {a.severity}
                  </Badge>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{a.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(a.timestamp)}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{a.description}</div>
                    <div className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground">
                      {CATEGORY_LABEL[a.category]}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Alert configuration</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="minUsd">Min whale transfer USD</Label>
                  <Input
                    id="minUsd"
                    type="number"
                    value={settings.minWhaleUsd}
                    onChange={(e) =>
                      updateSettings({ minWhaleUsd: Number(e.target.value) || 0 })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="depeg">Stablecoin depeg threshold (%)</Label>
                  <Input
                    id="depeg"
                    type="number"
                    step="0.001"
                    value={settings.stablecoinDepegThreshold * 100}
                    onChange={(e) =>
                      updateSettings({
                        stablecoinDepegThreshold: (Number(e.target.value) || 0) / 100,
                      })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="tokens">Watched tokens (comma separated)</Label>
                  <Input
                    id="tokens"
                    value={settings.watchedTokens.join(", ")}
                    onChange={(e) =>
                      updateSettings({
                        watchedTokens: e.target.value
                          .split(",")
                          .map((s) => s.trim().toUpperCase())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="ex">Watched exchanges</Label>
                  <Input
                    id="ex"
                    value={settings.watchedExchanges.join(", ")}
                    onChange={(e) =>
                      updateSettings({
                        watchedExchanges: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1"
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3 text-sm">
                  <Label htmlFor="toast">Toast notifications</Label>
                  <Switch
                    id="toast"
                    checked={settings.toastEnabled}
                    onCheckedChange={(checked) =>
                      updateSettings({ toastEnabled: !!checked })
                    }
                  />
                </div>
                <Button variant="outline" onClick={resetSettings}>
                  Reset to defaults
                </Button>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Enabled alert categories</div>
                {(Object.keys(CATEGORY_LABEL) as AlertCategory[]).map((cat) => (
                  <div
                    key={cat}
                    className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm"
                  >
                    <span>{CATEGORY_LABEL[cat]}</span>
                    <Switch
                      checked={settings.enabledCategories[cat]}
                      onCheckedChange={() => toggleCategory(cat)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
