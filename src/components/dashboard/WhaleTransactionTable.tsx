"use client";
import * as React from "react";
import { Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/common/RiskBadge";
import { TokenAvatar } from "@/components/common/TokenAvatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { WhaleTransaction } from "@/lib/types";
import { formatRelativeTime, formatUsdCompact, shortenHash } from "@/lib/utils/format";
import { toast } from "sonner";

const TYPE_LABEL: Record<WhaleTransaction["type"], string> = {
  exchange_deposit: "Exchange Deposit",
  exchange_withdrawal: "Exchange Withdrawal",
  unknown_wallet: "Unknown Wallet",
  bridge_transfer: "Bridge Transfer",
  stablecoin_mint: "Stablecoin Mint",
  stablecoin_burn: "Stablecoin Burn",
};

export function WhaleTransactionTable({
  transactions,
  limit,
  compact = false,
}: {
  transactions: WhaleTransaction[];
  limit?: number;
  compact?: boolean;
}) {
  const data = typeof limit === "number" ? transactions.slice(0, limit) : transactions;
  const [open, setOpen] = React.useState<WhaleTransaction | null>(null);

  const copyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      toast.success("Tx hash copied");
    } catch {
      toast.error("Clipboard unavailable");
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-3 py-2 text-left">Time</th>
            <th className="px-3 py-2 text-left">Token</th>
            <th className="px-3 py-2 text-left">Chain</th>
            <th className="px-3 py-2 text-left">From → To</th>
            <th className="px-3 py-2 text-left">Type</th>
            <th className="px-3 py-2 text-right">USD</th>
            <th className="px-3 py-2 text-left">Severity</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {data.map((tx) => (
            <tr
              key={tx.id}
              className="cursor-pointer border-t border-border/60 hover:bg-accent/40"
              onClick={() => setOpen(tx)}
            >
              <td className="px-3 py-2 text-xs text-muted-foreground whitespace-nowrap">
                {formatRelativeTime(tx.timestamp)}
              </td>
              <td className="px-3 py-2">
                <div className="flex items-center gap-2">
                  <TokenAvatar symbol={tx.token} size={20} />
                  <span className="font-medium">{tx.token}</span>
                </div>
              </td>
              <td className="px-3 py-2 text-muted-foreground">{tx.chain}</td>
              <td className="px-3 py-2 text-xs">
                <span className="text-muted-foreground">{tx.fromLabel}</span>
                <span className="px-1 text-muted-foreground">→</span>
                <span>{tx.toLabel}</span>
              </td>
              <td className="px-3 py-2 text-xs">{TYPE_LABEL[tx.type]}</td>
              <td className="px-3 py-2 text-right font-medium tabular-nums">
                {formatUsdCompact(tx.usdValue)}
              </td>
              <td className="px-3 py-2">
                <SeverityBadge severity={tx.severity} />
              </td>
              <td className="px-3 py-2">
                {!compact ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(tx.explorerUrl, "_blank", "noopener,noreferrer");
                    }}
                    aria-label="Open explorer"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                ) : null}
              </td>
            </tr>
          ))}
          {data.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-3 py-6 text-center text-sm text-muted-foreground">
                No whale transactions match your filters.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent>
          {open ? (
            <>
              <DialogHeader>
                <DialogTitle>Whale Transaction Detail</DialogTitle>
                <DialogDescription>
                  Severity {open.severity.toUpperCase()} · {TYPE_LABEL[open.type]} on {open.chain}
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <DetailRow label="Token" value={open.token} />
                <DetailRow label="USD Value" value={formatUsdCompact(open.usdValue)} />
                <DetailRow label="Amount" value={open.amount.toLocaleString(undefined, { maximumFractionDigits: 4 })} />
                <DetailRow label="Time" value={new Date(open.timestamp).toLocaleString()} />
                <DetailRow label="From" value={open.fromLabel} />
                <DetailRow label="To" value={open.toLabel} />
                <DetailRow label="Chain" value={open.chain} />
                <DetailRow label="Type" value={TYPE_LABEL[open.type]} />
              </div>
              <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs">
                <div className="text-muted-foreground">Transaction hash</div>
                <div className="mt-1 break-all font-mono">{shortenHash(open.hash, 16, 12)}</div>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => copyHash(open.hash)}>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(open.explorerUrl, "_blank", "noopener,noreferrer")}
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Open explorer
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 px-3 py-2">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-medium">{value}</div>
    </div>
  );
}
