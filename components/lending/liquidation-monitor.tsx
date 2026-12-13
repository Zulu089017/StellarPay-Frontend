"use client";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink } from "lucide-react";
import { useLiquidatable, type LiquidatablePosition } from "@/lib/hooks/use-spg";
import { useStellarPay } from "@/lib/hooks/use-stellarpay";
import { explorerTxUrl, formatToken } from "@/lib/stellar/client";

function largest(record: Record<string, string>): [string, string] | null {
  let best: [string, string] | null = null;
  for (const [asset, raw] of Object.entries(record)) {
    if (BigInt(raw) <= 0n) continue;
    if (!best || BigInt(raw) > BigInt(best[1])) best = [asset, raw];
  }
  return best;
}

export function LiquidationMonitor({ compact = false }: { compact?: boolean }) {
  const { positions, loading, error, reload } = useLiquidatable();
  const { client, address } = useStellarPay();
  const [pendingUser, setPendingUser] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [result, setResult] = useState<{ user: string; hash: string } | null>(null);

  async function liquidate(position: LiquidatablePosition) {
    setActionError(null);
    setResult(null);
    if (!client) {
      setActionError("Connect Freighter to liquidate.");
      return;
    }
    const debt = largest(position.debt);
    const collateral = largest(position.collateral);
    if (!debt || !collateral) {
      setActionError("Position has no seizable collateral.");
      return;
    }
    const repay = position.maxRepay[debt[0]] ?? (BigInt(debt[1]) / 2n).toString();
    if (
      !window.confirm(
        `Liquidate ${position.user}?\nRepay ${formatToken(repay)} ${debt[0]} to seize ${collateral[0]} collateral.`,
      )
    ) {
      return;
    }
    setPendingUser(position.user);
    try {
      const tx = await client.liquidate({
        borrower: position.user,
        debtAsset: debt[0],
        collateralAsset: collateral[0],
        repayAmount: repay,
      });
      setResult({ user: position.user, hash: tx.hash });
      reload();
    } catch (err: any) {
      setActionError(err?.message ?? "Liquidation failed");
    } finally {
      setPendingUser(null);
    }
  }

  if (loading && positions.length === 0) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Scanning positions…
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center gap-3 py-4 text-sm text-danger" role="alert">
        <span>Could not load positions: {error}</span>
        <Button size="sm" variant="outline" onClick={reload}>
          Retry
        </Button>
      </div>
    );
  }
  if (positions.length === 0) {
    return (
      <p className="py-6 text-sm text-muted-foreground">
        No indexed positions are below a 1.00 health factor.
      </p>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Borrower</th>
                <th className="px-4 py-3">Collateral</th>
                <th className="px-4 py-3">Debt</th>
                <th className="px-4 py-3 text-right">Health factor</th>
                {!compact && <th className="px-4 py-3 text-right">Max repay</th>}
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {positions.map((p) => {
                const collateral = largest(p.collateral);
                const debt = largest(p.debt);
                const maxRepay = debt ? p.maxRepay[debt[0]] : undefined;
                return (
                  <tr key={p.user} className="transition-colors hover:bg-accent/5">
                    <td className="px-4 py-3 font-mono text-xs" title={p.user}>
                      {p.user.slice(0, 6)}…{p.user.slice(-4)}
                    </td>
                    <td className="px-4 py-3">
                      {collateral ? (
                        <Badge variant="stellar">
                          {formatToken(collateral[1])} {collateral[0]}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {debt ? `${formatToken(debt[1])} ${debt[0]}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <HF value={p.healthFactor} />
                    </td>
                    {!compact && (
                      <td className="px-4 py-3 text-right font-mono">
                        {maxRepay && debt ? `${formatToken(maxRepay)} ${debt[0]}` : "—"}
                      </td>
                    )}
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => liquidate(p)}
                        disabled={!address || pendingUser !== null}
                        title={address ? "Liquidate position" : "Connect Freighter to liquidate"}
                      >
                        {pendingUser === p.user && (
                          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                        )}
                        Liquidate
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {actionError && (
          <p role="alert" className="px-4 py-3 text-sm text-danger">
            {actionError}
          </p>
        )}
        {result && (
          <p role="status" className="px-4 py-3 text-sm">
            Liquidated {result.user.slice(0, 6)}…{" "}
            <a
              className="inline-flex items-center gap-1 text-success underline"
              href={explorerTxUrl(result.hash)}
              target="_blank"
              rel="noreferrer"
            >
              View transaction <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function HF({ value }: { value: number }) {
  const color = value < 1 ? "danger" : value < 1.2 ? "warning" : "success";
  return <Badge variant={color as any}>{value.toFixed(2)}</Badge>;
}
