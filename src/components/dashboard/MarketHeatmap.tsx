"use client";
import { TokenAvatar } from "@/components/common/TokenAvatar";
import type { CoinMarket } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

function intensityColor(pct: number): string {
  const v = Math.max(-10, Math.min(10, pct));
  if (v >= 0) {
    const alpha = 0.15 + (v / 10) * 0.55;
    return `rgba(34, 197, 94, ${alpha.toFixed(2)})`;
  }
  const alpha = 0.15 + (Math.abs(v) / 10) * 0.55;
  return `rgba(239, 68, 68, ${alpha.toFixed(2)})`;
}

export function MarketHeatmap({ coins }: { coins: CoinMarket[] }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
      {coins.slice(0, 24).map((c) => (
        <div
          key={c.id}
          className={cn(
            "flex flex-col gap-1 rounded-lg border border-border p-3 text-center text-xs",
          )}
          style={{ background: intensityColor(c.price_change_percentage_24h ?? 0) }}
        >
          <div className="flex items-center justify-center gap-1">
            <TokenAvatar symbol={c.symbol} image={c.image} size={16} />
            <span className="text-[11px] font-medium uppercase">{c.symbol}</span>
          </div>
          <div
            className={cn(
              "font-semibold tabular-nums",
              (c.price_change_percentage_24h ?? 0) >= 0 ? "text-success" : "text-danger",
            )}
          >
            {(c.price_change_percentage_24h ?? 0) > 0 ? "+" : ""}
            {(c.price_change_percentage_24h ?? 0).toFixed(2)}%
          </div>
        </div>
      ))}
    </div>
  );
}
