"use client";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatUsdCompact } from "@/lib/utils/format";

export interface AreaTrendPoint {
  label: string;
  value: number;
  secondary?: number;
}

interface AreaTrendProps {
  data: AreaTrendPoint[];
  color?: string;
  secondaryColor?: string;
  height?: number;
  unit?: "currency" | "number" | "percent";
  showSecondary?: boolean;
  secondaryLabel?: string;
  primaryLabel?: string;
}

function fmt(value: number, unit: "currency" | "number" | "percent") {
  if (unit === "currency") return formatUsdCompact(value);
  if (unit === "percent") return `${value.toFixed(2)}%`;
  return Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

export function AreaTrend({
  data,
  color = "var(--primary)",
  secondaryColor = "var(--info)",
  height = 220,
  unit = "currency",
  showSecondary = false,
  secondaryLabel = "Secondary",
  primaryLabel = "Value",
}: AreaTrendProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="trend-primary" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.5} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="trend-secondary" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={secondaryColor} stopOpacity={0.4} />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          minTickGap={20}
        />
        <YAxis
          tickFormatter={(v) => fmt(v, unit)}
          tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={56}
        />
        <Tooltip
          contentStyle={{
            background: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            fontSize: 12,
          }}
          formatter={(v, key) => [
            fmt(Number(v ?? 0), unit),
            key === "value" ? primaryLabel : secondaryLabel,
          ]}
          labelClassName="text-xs"
        />
        <Area
          type="monotone"
          dataKey="value"
          name={primaryLabel}
          stroke={color}
          strokeWidth={2}
          fill="url(#trend-primary)"
          isAnimationActive={false}
        />
        {showSecondary ? (
          <Area
            type="monotone"
            dataKey="secondary"
            name={secondaryLabel}
            stroke={secondaryColor}
            strokeWidth={2}
            fill="url(#trend-secondary)"
            isAnimationActive={false}
          />
        ) : null}
      </AreaChart>
    </ResponsiveContainer>
  );
}
