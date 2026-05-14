"use client";
import { CircleDot, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function LiveBadge({ isFallback }: { isFallback: boolean }) {
  if (isFallback) {
    return (
      <Badge variant="warning" className="gap-1">
        <ShieldAlert className="h-3 w-3" /> Fallback data
      </Badge>
    );
  }
  return (
    <Badge variant="success" className="gap-1">
      <CircleDot className="h-2.5 w-2.5 pulse-dot" /> Live
    </Badge>
  );
}
