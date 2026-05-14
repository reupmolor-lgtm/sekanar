"use client";
import { Badge } from "@/components/ui/badge";
import type { RiskPulse, Severity } from "@/lib/types";

const SEVERITY_MAP: Record<Severity, { label: string; variant: "success" | "warning" | "danger" | "info" }> = {
  low: { label: "Low", variant: "success" },
  medium: { label: "Medium", variant: "info" },
  high: { label: "High", variant: "warning" },
  critical: { label: "Critical", variant: "danger" },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const info = SEVERITY_MAP[severity];
  return <Badge variant={info.variant}>{info.label}</Badge>;
}

const RISK_MAP: Record<RiskPulse, { label: string; variant: "success" | "warning" | "danger" }> = {
  low: { label: "Low Risk", variant: "success" },
  medium: { label: "Medium Risk", variant: "warning" },
  high: { label: "High Risk", variant: "danger" },
};

export function RiskBadge({ level }: { level: RiskPulse }) {
  const info = RISK_MAP[level];
  return <Badge variant={info.variant}>{info.label}</Badge>;
}

type StatusVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "primary"
  | "default";

const STATUS_VARIANTS: Record<string, StatusVariant> = {
  Normal: "success",
  Warning: "warning",
  Critical: "danger",
  Volatile: "info",
  "Whale Activity": "primary",
  Healthy: "success",
  Watch: "warning",
  Risk: "danger",
};

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS_VARIANTS[status] ?? "default";
  return <Badge variant={variant}>{status}</Badge>;
}
