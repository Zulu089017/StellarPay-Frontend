"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink, RefreshCw } from "lucide-react";
import { ASSETS, type Asset, explorerTxUrl, toBaseUnits } from "@/lib/stellar/client";
import { useStellarPay } from "@/lib/hooks/use-stellarpay";
import { useMarkets } from "@/lib/hooks/use-spg";

export function BorrowCard() {
  const { client, address } = useStellarPay();
  const { markets } = useMarkets();
  const [collateral, setCollateral] = useState<Asset>("XLM");
  const [cAmount, setCAmount] = useState("");
  const [debt, setDebt] = useState<Asset>("USDC");
  const [bAmount, setBAmount] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ hash: string; amount: string; asset: string } | null>(
    null,
  );
  const [healthFactor, setHealthFactor] = useState<number | null>(null);
  const [hfLoading, setHfLoading] = useState(false);

  const borrowMarket = useMemo(() => markets.find((m) => m.asset === debt), [markets, debt]);

  const loadHealth = useCallback(async () => {
    if (!client || !address) {
      setHealthFactor(null);
      return;
    }
    setHfLoading(true);
    try {
      const hf = await client.getOnchainHealthFactor(address);
      setHealthFactor(hf.healthFactor);
    } catch {
      setHealthFactor(null);
    } finally {
      setHfLoading(false);
    }
  }, [client, address]);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  async function submit() {
    setError(null);
    setResult(null);
    if (!client) {
      setError("Connect Freighter to borrow.");
      return;
    }
    let collateralUnits: bigint;
    let borrowUnits: bigint;
    try {
      collateralUnits = toBaseUnits(cAmount);
      borrowUnits = toBaseUnits(bAmount);
    } catch (err: any) {
      setError(err.message);
      return;
    }
    setPending(true);
    try {
      const tx = await client.borrow({
        collateralAsset: collateral,
        collateralAmount: collateralUnits.toString(),
        debtAsset: debt,
        borrowAmount: borrowUnits.toString(),
      });
      setResult({ hash: tx.hash, amount: bAmount.trim(), asset: debt });
      setCAmount("");
      setBAmount("");
      await loadHealth();
    } catch (err: any) {
      setError(err?.message ?? "Borrow transaction failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Borrow</CardTitle>
        <CardDescription>
          Post additional collateral and draw debt in one Soroban transaction. LTV is enforced
          on-chain.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="sr-only">Collateral</legend>
          <div className="space-y-2">
            <Label htmlFor="borrow-collateral-asset">Collateral</Label>
            <select
              id="borrow-collateral-asset"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={collateral}
              onChange={(e) => setCollateral(e.target.value as Asset)}
            >
              {ASSETS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="borrow-collateral-amount">Collateral amount</Label>
            <Input
              id="borrow-collateral-amount"
              type="text"
              inputMode="decimal"
              value={cAmount}
              onChange={(e) => setCAmount(e.target.value)}
              placeholder="0.0"
            />
          </div>
        </fieldset>

        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="sr-only">Debt</legend>
          <div className="space-y-2">
            <Label htmlFor="borrow-debt-asset">Borrow asset</Label>
            <select
              id="borrow-debt-asset"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={debt}
              onChange={(e) => setDebt(e.target.value as Asset)}
            >
              {ASSETS.filter((a) => a !== collateral).map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="borrow-debt-amount">Borrow amount</Label>
            <Input
              id="borrow-debt-amount"
              type="text"
              inputMode="decimal"
              value={bAmount}
              onChange={(e) => setBAmount(e.target.value)}
              placeholder="0.0"
            />
          </div>
        </fieldset>

        <div className="rounded-md border border-border/60 bg-card/30 p-3 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>
              Current health factor{" "}
              {hfLoading && <Loader2 className="ml-1 inline h-3 w-3 animate-spin" />}
            </span>
            <span className="inline-flex items-center gap-1">
              {healthFactor === null || !Number.isFinite(healthFactor)
                ? "—"
                : healthFactor.toFixed(2)}
              <button
                type="button"
                onClick={loadHealth}
                className="ml-1 rounded p-0.5 hover:text-foreground"
                aria-label="Refresh health factor"
              >
                <RefreshCw className="h-3 w-3" />
              </button>
            </span>
          </div>
          <div className="flex justify-between">
            <span>Borrow APY</span>
            <span className="text-danger">
              {borrowMarket ? `${(borrowMarket.borrowApy * 100).toFixed(2)}%` : "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Max LTV</span>
            <span>75%</span>
          </div>
        </div>

        <Button
          onClick={submit}
          disabled={pending || !cAmount || !bAmount || !address}
          className="w-full"
          aria-busy={pending}
        >
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {pending ? "Borrowing…" : !address ? "Connect wallet to borrow" : "Borrow"}
        </Button>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        {result && (
          <div
            role="status"
            className="rounded-md border border-success/40 bg-success/5 p-3 text-sm"
          >
            Borrowed {result.amount} {result.asset}.{" "}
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
