"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, ArrowDownLeft, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWallet } from "@/components/wallet/wallet-provider";
import { useHistory, type HistoryItem } from "@/lib/hooks/use-spg";
import { explorerTxUrl, formatToken } from "@/lib/stellar/client";

const typeConfig: Record<string, { label: string; icon: typeof ArrowUpRight; variant: string }> = {
  supply: { label: "Supply", icon: ArrowDownLeft, variant: "success" },
  withdraw: { label: "Withdraw", icon: ArrowUpRight, variant: "warning" },
  borrow: { label: "Borrow", icon: ArrowUpRight, variant: "danger" },
  repay: { label: "Repay", icon: ArrowDownLeft, variant: "success" },
  liquidation: { label: "Liquidation", icon: ArrowUpRight, variant: "danger" },
  bridge: { label: "Bridge", icon: ArrowUpRight, variant: "stellar" },
};

export default function HistoryPage() {
  const { account } = useWallet();
  const address = account?.kind === "freighter" ? account.publicKey : null;
  const { items, loading, error, reload } = useHistory(address);
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    if (!items) return [];
    if (filter === "all") return items;
    return items.filter((tx) => tx.type === filter);
  }, [items, filter]);

  return (
    <div className="container py-12">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Transaction History</h1>
            <p className="mt-2 text-muted-foreground">
              Indexed lending and bridge activity for your account.
            </p>
          </div>
          <label className="sr-only" htmlFor="history-filter">
            Filter transactions
          </label>
          <select
            id="history-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
          >
            <option value="all">All types</option>
            {Object.entries(typeConfig).map(([value, cfg]) => (
              <option key={value} value={value}>
                {cfg.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-8 space-y-1">
          {!address && (
            <p className="rounded-lg border border-border/40 p-6 text-sm text-muted-foreground">
              Connect Freighter to load your transaction history.
            </p>
          )}
          {address && loading && items === null && (
            <p className="flex items-center gap-2 p-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading history…
            </p>
          )}
          {address && error && (
            <div
              className="flex items-center gap-3 rounded-lg border border-danger/40 p-4 text-sm text-danger"
              role="alert"
            >
              <span>Could not load history: {error}</span>
              <Button size="sm" variant="outline" onClick={reload}>
                Retry
              </Button>
            </div>
          )}
          {address && !loading && !error && filtered.length === 0 && (
            <p className="rounded-lg border border-border/40 p-6 text-sm text-muted-foreground">
              No indexed activity{filter === "all" ? "" : ` of type ${filter}`} for this account
              yet.
            </p>
          )}
          {filtered.map((tx, index) => (
            <HistoryRow key={`${tx.hash}-${tx.type}-${index}`} tx={tx} />
          ))}
        </div>
      </div>
    </div>
  );
}

const variantClasses: Record<string, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
  stellar: "bg-stellar/10 text-stellar",
  polygon: "bg-polygon/10 text-polygon",
  secondary: "bg-secondary text-secondary-foreground",
};

function HistoryRow({ tx }: { tx: HistoryItem }) {
  const cfg = typeConfig[tx.type] ?? typeConfig.supply;
  const Icon = cfg.icon;
  const positive = tx.type === "supply" || tx.type === "repay" || tx.direction === "wrap";
  const label = tx.type === "bridge" && tx.direction ? `Bridge · ${tx.direction}` : cfg.label;
  const assetLabel = tx.asset === "wrapped" ? "wrapped" : tx.asset;
  const colorClass = variantClasses[cfg.variant] ?? variantClasses.secondary;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border/40 p-4 transition-colors hover:bg-accent/5">
      <div className="flex min-w-0 items-center gap-4">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colorClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium capitalize">{label}</span>
            <Badge variant="outline" className="text-[10px]">
              {assetLabel}
            </Badge>
          </div>
          <p className="truncate font-mono text-xs text-muted-foreground mt-0.5">{tx.hash}</p>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <div
          className={`font-mono text-sm font-medium ${positive ? "text-success" : "text-danger"}`}
        >
          {positive ? "+" : "-"}
          {formatToken(tx.amount)} {assetLabel === "wrapped" ? "" : assetLabel}
        </div>
        <div className="mt-0.5 flex items-center justify-end gap-2">
          <span className="text-xs text-muted-foreground">
            {new Date(tx.timestamp).toLocaleString()}
          </span>
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              tx.status === "confirmed" || tx.status === "released"
                ? "bg-success"
                : tx.status === "failed"
                  ? "bg-danger"
                  : "bg-warning"
            }`}
            title={tx.status}
          />
        </div>
      </div>

      <Button variant="ghost" size="icon" className="ml-2 shrink-0" asChild>
        <a
          href={explorerTxUrl(tx.hash, tx.chain, tx.chainId)}
          target="_blank"
          rel="noreferrer"
          aria-label={`View transaction ${tx.hash} on explorer`}
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </Button>
    </div>
  );
}
