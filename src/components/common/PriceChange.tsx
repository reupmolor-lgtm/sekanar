"use client";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function PriceChange({
  value,
  className,
  showIcon = true,
}: {
  value: number | null | undefined;
  className?: string;
  showIcon?: boolean;
}) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return <span className={cn("text-muted-foreground tabular-nums", className)}>—</span>;
  }
  const positive = value > 0;
  const neutral = value === 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 tabular-nums font-medium",
        neutral ? "text-muted-foreground" : positive ? "text-success" : "text-danger",
        className,
      )}
    >
      {showIcon ? (
        neutral ? (
          <Minus className="h-3 w-3" />
        ) : positive ? (
          <ArrowUp className="h-3 w-3" />
        ) : (
          <ArrowDown className="h-3 w-3" />
        )
      ) : null}
      {positive ? "+" : ""}
      {value.toFixed(2)}%
    </span>
  );
}
