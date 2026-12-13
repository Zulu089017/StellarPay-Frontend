"use client";
import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink } from "lucide-react";
import { ASSETS, type Asset, formatToken, explorerTxUrl, toBaseUnits } from "@/lib/stellar/client";
import { useStellarPay } from "@/lib/hooks/use-stellarpay";
import { useMarkets } from "@/lib/hooks/use-spg";

export function SupplyCard() {
  const { client, address } = useStellarPay();
  const { markets } = useMarkets();
  const [asset, setAsset] = useState<Asset>("XLM");
  const [amount, setAmount] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ hash: string; amount: string; asset: string } | null>(
    null,
  );

  const market = useMemo(() => markets.find((m) => m.asset === asset), [markets, asset]);
  const supplyApy = market?.supplyApy;

  async function submit() {
    setError(null);
    setResult(null);
    if (!client) {
      setError("Connect Freighter to supply.");
      return;
    }
    let units: bigint;
    try {
      units = toBaseUnits(amount);
    } catch (err: any) {
      setError(err.message);
      return;
    }
    setPending(true);
    try {
      const tx = await client.supply(asset, units.toString());
      setResult({ hash: tx.hash, amount: amount.trim(), asset });
      setAmount("");
    } catch (err: any) {
      setError(err?.message ?? "Supply transaction failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Supply collateral</CardTitle>
        <CardDescription>
          Deposit assets into the Soroban vault. Amounts are token units (7 decimals).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="supply-asset">Asset</Label>
          <div id="supply-asset" className="flex gap-2" role="group" aria-label="Collateral asset">
            {ASSETS.map((a) => (
              <Button
                key={a}
                type="button"
                size="sm"
                variant={asset === a ? "default" : "outline"}
                onClick={() => setAsset(a)}
                aria-pressed={asset === a}
              >
                {a}
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="supply-amount">Amount</Label>
          <Input
            id="supply-amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            aria-invalid={!!error}
          />
        </div>
        <div className="rounded-md border border-border/60 bg-card/30 p-3 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>Supply APY</span>
            <span className="text-success">
              {supplyApy === undefined || market === undefined
                ? "—"
                : `${(supplyApy * 100).toFixed(2)}%`}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Collateral LTV</span>
            <span>75% (pool limit)</span>
          </div>
          {market && (
            <div className="flex justify-between">
              <span>Total supplied</span>
              <span>
                {formatToken(market.totalSupply)} {asset}
              </span>
            </div>
          )}
        </div>
        <Button
          onClick={submit}
          disabled={pending || !amount || !address}
          className="w-full"
          aria-busy={pending}
        >
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {pending
            ? "Supplying…"
            : !address
              ? "Connect wallet to supply"
              : `Supply ${amount ? `${amount} ${asset}` : ""}`.trim()}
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
            Supplied {result.amount} {result.asset}.{" "}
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
