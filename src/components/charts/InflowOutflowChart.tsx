"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatUsdCompact } from "@/lib/utils/format";

export interface FlowPoint {
  label: string;
  inflow: number;
  outflow: number;
  net: number;
}

export function InflowOutflowChart({
  data,
  height = 260,
}: {
  data: FlowPoint[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis tickFormatter={(v) => formatUsdCompact(v)} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={64} />
        <Tooltip
          contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }}
          formatter={(v, name) => [formatUsdCompact(Number(v ?? 0)), String(name)]}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="inflow" name="Inflow" fill="var(--danger)" stackId="a" radius={[4, 4, 0, 0]} />
        <Bar dataKey="outflow" name="Outflow" fill="var(--success)" stackId="b" radius={[4, 4, 0, 0]} />
        <Line type="monotone" dataKey="net" name="Net" stroke="var(--info)" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function NetflowChart({ data, height = 200 }: { data: FlowPoint[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis tickFormatter={(v) => formatUsdCompact(v)} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={64} />
        <Tooltip
          contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }}
          formatter={(v) => [formatUsdCompact(Number(v ?? 0)), "Net flow"]}
        />
        <Bar dataKey="net" radius={[4, 4, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.net >= 0 ? "var(--success)" : "var(--danger)"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
