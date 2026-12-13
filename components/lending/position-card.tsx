"use client";
import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink, RefreshCw } from "lucide-react";
import { ASSETS, type Asset, explorerTxUrl, formatToken, toBaseUnits } from "@/lib/stellar/client";
import { useStellarPay } from "@/lib/hooks/use-stellarpay";

interface Position {
  collateral: Record<string, string>;
  debt: Record<string, string>;
}

export function PositionCard() {
  const { client, address } = useStellarPay();
  const [position, setPosition] = useState<Position | null>(null);
  const [healthFactor, setHealthFactor] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [withdrawAsset, setWithdrawAsset] = useState<Asset>("XLM");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [repayAsset, setRepayAsset] = useState<Asset>("USDC");
  const [repayAmount, setRepayAmount] = useState("");
  const [action, setAction] = useState<"withdraw" | "repay" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [result, setResult] = useState<{ kind: string; hash: string; detail: string } | null>(null);

  const load = useCallback(async () => {
    if (!client || !address) {
      setPosition(null);
      setHealthFactor(null);
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      const [pos, hf] = await Promise.all([
        client.getOnchainPosition(address),
        client.getOnchainHealthFactor(address),
      ]);
      setPosition(pos);
      setHealthFactor(hf.healthFactor);
    } catch (err: any) {
      setLoadError(err?.message ?? "Failed to read position");
    } finally {
      setLoading(false);
    }
  }, [client, address]);

  useEffect(() => {
    load();
  }, [load]);

  async function submitWithdraw() {
    setActionError(null);
    setResult(null);
    if (!client) return setActionError("Connect Freighter first.");
    let units: bigint;
    try {
      units = toBaseUnits(withdrawAmount);
    } catch (err: any) {
      return setActionError(err.message);
    }
    setAction("withdraw");
    try {
      const tx = await client.withdraw(withdrawAsset, units.toString());
      setResult({ kind: "Withdraw", hash: tx.hash, detail: `${withdrawAmount} ${withdrawAsset}` });
      setWithdrawAmount("");
      await load();
    } catch (err: any) {
      setActionError(err?.message ?? "Withdraw failed");
    } finally {
      setAction(null);
    }
  }

  async function submitRepay() {
    setActionError(null);
    setResult(null);
    if (!client) return setActionError("Connect Freighter first.");
    let units: bigint;
    try {
      units = toBaseUnits(repayAmount);
    } catch (err: any) {
      return setActionError(err.message);
    }
    setAction("repay");
    try {
      const tx = await client.repay(repayAsset, units.toString());
      setResult({
        kind: "Repay",
        hash: tx.hash,
        detail: `${formatToken(tx.repaid)} ${repayAsset}`,
      });
      setRepayAmount("");
      await load();
    } catch (err: any) {
      setActionError(err?.message ?? "Repay failed");
    } finally {
      setAction(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Your position</CardTitle>
            <CardDescription>Read live from the vault and lending pool.</CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={load}
            disabled={!address || loading}
            aria-label="Refresh position"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {!address && (
          <p className="text-sm text-muted-foreground">Connect Freighter to view your position.</p>
        )}
        {address && loadError && (
          <p role="alert" className="text-sm text-danger">
            {loadError}
          </p>
        )}
        {address && position && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-border/60 p-3 text-sm">
              <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
                Collateral
              </p>
              {Object.entries(position.collateral).map(([asset, raw]) => (
                <div key={asset} className="flex justify-between">
                  <span>{asset}</span>
                  <span className="font-mono">{formatToken(raw)}</span>
                </div>
              ))}
            </div>
            <div className="rounded-md border border-border/60 p-3 text-sm">
              <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">Debt</p>
              {Object.entries(position.debt).map(([asset, raw]) => (
                <div key={asset} className="flex justify-between">
                  <span>{asset}</span>
                  <span className="font-mono">{formatToken(raw)}</span>
                </div>
              ))}
            </div>
            <div className="sm:col-span-2 text-sm">
              Health factor:{" "}
              <span
                className={
                  healthFactor === null
                    ? "text-muted-foreground"
                    : healthFactor < 1
                      ? "text-danger"
                      : healthFactor < 1.2
                        ? "text-warning"
                        : "text-success"
                }
              >
                {healthFactor === null || !Number.isFinite(healthFactor)
                  ? "no debt"
                  : healthFactor.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="withdraw-asset">Withdraw asset</Label>
            <select
              id="withdraw-asset"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={withdrawAsset}
              onChange={(e) => setWithdrawAsset(e.target.value as Asset)}
            >
              {ASSETS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <Input
              aria-label="Withdraw amount"
              type="text"
              inputMode="decimal"
              placeholder="0.0"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
            />
            <Button
              className="w-full"
              variant="outline"
              onClick={submitWithdraw}
              disabled={!address || action !== null || !withdrawAmount}
            >
              {action === "withdraw" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Withdraw
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="repay-asset">Repay asset</Label>
            <select
              id="repay-asset"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={repayAsset}
              onChange={(e) => setRepayAsset(e.target.value as Asset)}
            >
              {ASSETS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <Input
              aria-label="Repay amount"
              type="text"
              inputMode="decimal"
              placeholder="0.0"
              value={repayAmount}
              onChange={(e) => setRepayAmount(e.target.value)}
            />
            <Button
              className="w-full"
              variant="outline"
              onClick={submitRepay}
              disabled={!address || action !== null || !repayAmount}
            >
              {action === "repay" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Repay
            </Button>
          </div>
        </div>

        {actionError && (
          <p role="alert" className="text-sm text-danger">
            {actionError}
          </p>
        )}
        {result && (
          <div
            role="status"
            className="rounded-md border border-success/40 bg-success/5 p-3 text-sm"
          >
            {result.kind} {result.detail}.{" "}
            <a
              className="inline-flex items-center gap-1 text-success underline"
              href={explorerTxUrl(result.hash)}
              target="_blank"
              rel="noreferrer"
            >
              View transaction <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
