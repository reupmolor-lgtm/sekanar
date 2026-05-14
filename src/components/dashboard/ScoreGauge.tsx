"use client";
import { Card, CardContent } from "@/components/ui/card";
import type { ScoringResult } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

const LEVEL_COLOR: Record<ScoringResult["level"], string> = {
  low: "var(--success)",
  medium: "var(--info)",
  high: "var(--warning)",
  critical: "var(--danger)",
};

export function ScoreGauge({
  title,
  result,
  className,
}: {
  title: string;
  result: ScoringResult;
  className?: string;
}) {
  const color = LEVEL_COLOR[result.level];
  const score = Math.round(result.score);
  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-30"
        style={{ background: `radial-gradient(circle at top, ${color}, transparent 70%)` }}
        aria-hidden
      />
      <CardContent className="relative space-y-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              {title}
            </div>
            <div className="mt-1 text-3xl font-semibold tabular-nums">{score}</div>
          </div>
          <div
            className="rounded-full px-2.5 py-1 text-xs font-medium"
            style={{ background: `${color}22`, color }}
          >
            {result.label}
          </div>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${score}%`, background: color }}
          />
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{result.explanation}</p>
      </CardContent>
    </Card>
  );
}
