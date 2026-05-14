"use client";
import { cn } from "@/lib/utils/cn";

const COLORS = [
  "#6366f1",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#38bdf8",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
  "#f97316",
];

function colorFromString(s: string): string {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i);
    hash |= 0;
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

export function TokenAvatar({
  symbol,
  image,
  size = 28,
  className,
}: {
  symbol: string;
  image?: string;
  size?: number;
  className?: string;
}) {
  const initials = symbol.slice(0, 3).toUpperCase();
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={symbol}
        width={size}
        height={size}
        className={cn("rounded-full border border-border bg-muted", className)}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    );
  }
  const bg = colorFromString(symbol);
  return (
    <span
      style={{ width: size, height: size, background: bg }}
      className={cn(
        "inline-flex items-center justify-center rounded-full text-[10px] font-semibold text-white",
        className,
      )}
      aria-hidden
    >
      {initials}
    </span>
  );
}
