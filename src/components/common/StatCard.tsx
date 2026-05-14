"use client";
import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  hint?: React.ReactNode;
  trend?: number;
  className?: string;
  loading?: boolean;
}

export function StatCard({ label, value, icon, hint, trend, className, loading }: StatCardProps) {
  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
            <div className="text-2xl font-semibold tabular-nums">
              {loading ? <span className="inline-block h-7 w-28 rounded skeleton-shimmer" /> : value}
            </div>
          </div>
          {icon ? (
            <div className="rounded-xl border border-border bg-secondary p-2 text-muted-foreground">
              {icon}
            </div>
          ) : null}
        </div>
        {hint || typeof trend === "number" ? (
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            {typeof trend === "number" ? (
              <span
                className={cn(
                  "font-medium",
                  trend > 0 ? "text-success" : trend < 0 ? "text-danger" : "text-muted-foreground",
                )}
              >
                {trend > 0 ? "+" : ""}
                {trend.toFixed(2)}%
              </span>
            ) : null}
            {hint}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
