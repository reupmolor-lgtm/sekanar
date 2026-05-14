"use client";
import { TokenAvatar } from "@/components/common/TokenAvatar";
import { StatusBadge } from "@/components/common/RiskBadge";
import type { StablecoinPeg } from "@/lib/types";
import { formatPercent, formatUsd, formatUsdCompact } from "@/lib/utils/format";

export function StablecoinPegTable({ data }: { data: StablecoinPeg[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-3 py-2 text-left">Stablecoin</th>
            <th className="px-3 py-2 text-right">Price</th>
            <th className="px-3 py-2 text-right">Peg Deviation</th>
            <th className="px-3 py-2 text-right">Market Cap</th>
            <th className="px-3 py-2 text-right">24h Volume</th>
            <th className="px-3 py-2 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {data.map((s) => (
            <tr key={s.id} className="border-t border-border/60">
              <td className="px-3 py-2">
                <div className="flex items-center gap-2">
                  <TokenAvatar symbol={s.symbol} size={20} />
                  <div>
                    <div className="font-medium">{s.symbol}</div>
                    <div className="text-[11px] text-muted-foreground">{s.name}</div>
                  </div>
                </div>
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{formatUsd(s.price)}</td>
              <td
                className={`px-3 py-2 text-right tabular-nums ${
                  Math.abs(s.pegDeviation) > 0.005
                    ? "text-warning"
                    : "text-muted-foreground"
                }`}
              >
                {formatPercent(s.pegDeviation * 100)}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{formatUsdCompact(s.marketCap)}</td>
              <td className="px-3 py-2 text-right tabular-nums">
                {s.volume24h ? formatUsdCompact(s.volume24h) : "—"}
              </td>
              <td className="px-3 py-2">
                <StatusBadge status={s.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
