"use client";
import * as React from "react";
import {
  Menu,
  Moon,
  RefreshCcw,
  Search,
  Sun,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useGlobalMarket } from "@/lib/data/useGlobalMarket";
import { formatUsdCompact } from "@/lib/utils/format";
import { PriceChange } from "@/components/common/PriceChange";
import { useSettingsStore } from "@/lib/stores/settings";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils/cn";

export function Topbar({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const { btcPrice, ethPrice, btcChange, ethChange, marketCap, loading, isFallback, refresh } = useGlobalMarket();
  const { resolvedTheme, setTheme } = useTheme();
  const dataMode = useSettingsStore((s) => s.dataMode);
  const [search, setSearch] = React.useState("");
  const searchRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key.toLowerCase() === "r" && e.altKey) {
        e.preventDefault();
        refresh();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [refresh]);

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenSidebar}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="relative w-full max-w-md flex-1 lg:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={searchRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tokens, wallets, tx…  ( / )"
          className="pl-9"
        />
      </div>

      <div className="hidden flex-1 items-center gap-4 md:flex">
        <PriceTicker
          label="BTC"
          price={btcPrice}
          change={btcChange}
          loading={loading}
          isFallback={isFallback}
        />
        <PriceTicker
          label="ETH"
          price={ethPrice}
          change={ethChange}
          loading={loading}
          isFallback={isFallback}
        />
        <div className="hidden items-center gap-2 rounded-lg border border-border bg-card/70 px-3 py-1.5 text-xs xl:flex">
          <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-muted-foreground">Mcap</span>
          <span className="font-medium tabular-nums">{formatUsdCompact(marketCap)}</span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Badge variant={dataMode === "demo" ? "warning" : isFallback ? "info" : "success"}>
          {dataMode === "demo" ? "Demo" : isFallback ? "Fallback" : "Live"}
        </Badge>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button variant="outline" size="icon" onClick={() => refresh()} aria-label="Refresh">
          <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </div>
    </header>
  );
}

function PriceTicker({
  label,
  price,
  change,
  loading,
  isFallback,
}: {
  label: string;
  price: number | null;
  change: number | null;
  loading: boolean;
  isFallback: boolean;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-card/70 px-3 py-1.5 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">
        {loading && price === null ? "…" : formatUsdCompact(price ?? 0)}
      </span>
      {change !== null ? <PriceChange value={change} className="text-[11px]" /> : null}
      {isFallback ? <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden /> : null}
    </div>
  );
}
