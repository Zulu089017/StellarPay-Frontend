"use client";
import { useState } from "react";
import { ArrowDown, AlertTriangle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useWallet } from "@/components/wallet/wallet-provider";
import { manifest, toBaseUnits } from "@/lib/stellar/client";

type Mode = "wrap" | "unwrap";
type Chain = "ethereum" | "polygon";

const CHAIN_LABELS: Record<Chain, string> = {
  ethereum: "Ethereum",
  polygon: "Polygon",
};

const CHAIN_BADGE: Record<Chain, "ethereum" | "polygon"> = {
  ethereum: "ethereum",
  polygon: "polygon",
};

function bridgeDeployed(chain: Chain): boolean {
  const address = manifest.evm?.[chain]?.bridge;
  return !!address && address !== "0x0000000000000000000000000000000000000000";
}

function amountErrorFor(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    toBaseUnits(trimmed);
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : "Enter a valid amount";
  }
}

export function BridgeWidget() {
  const { account } = useWallet();
  const [mode, setMode] = useState<Mode>("wrap");
  const [chain, setChain] = useState<Chain>("ethereum");
  const [amount, setAmount] = useState("");
  const [dest, setDest] = useState("");

  const deployed = bridgeDeployed(chain);
  const stellarAddress = account?.kind === "freighter" ? account.publicKey : "";
  const amountError = amountErrorFor(amount);

  return (
    <Card className="relative overflow-hidden">
      <CardContent className="space-y-5 p-6">
        <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <div>
            <p className="font-medium">Bridge contracts are not deployed on Stellar Testnet.</p>
            <p className="mt-1 text-muted-foreground">
              Wrap and unwrap are disabled until an EVM bridge and attester set are deployed.
              Lending on Stellar is live — see the{" "}
              <a href="/lend" className="underline">
                lend page
              </a>
              .
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant={mode === "wrap" ? "default" : "outline"}
            onClick={() => setMode("wrap")}
            className="flex-1"
            size="sm"
          >
            Wrap
          </Button>
          <Button
            variant={mode === "unwrap" ? "default" : "outline"}
            onClick={() => setMode("unwrap")}
            className="flex-1"
            size="sm"
          >
            Unwrap
          </Button>
        </div>

        <div className="space-y-2">
          <Label>Source chain</Label>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CHAIN_LABELS) as Chain[]).map((c) => (
              <button
                key={c}
                onClick={() => setChain(c)}
                className={`rounded-md border px-3 py-1.5 text-sm transition-all ${
                  chain === c
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card/40 text-muted-foreground hover:bg-card/80"
                }`}
                aria-pressed={chain === c}
              >
                <Badge variant={CHAIN_BADGE[c]} className="mr-2">
                  {CHAIN_LABELS[c]}
                </Badge>
                {bridgeDeployed(c) ? "deployed" : "not deployed"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bridge-from">
            From ({mode === "wrap" ? "source token" : "wrapped token"})
          </Label>
          <Input
            id="bridge-from"
            placeholder="0x… token address"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
          />
        </div>

        <div className="grid place-items-center">
          <div className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card/50">
            <ArrowDown className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bridge-amount">Amount</Label>
          <Input
            id="bridge-amount"
            type="text"
            inputMode="decimal"
            placeholder="0.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-invalid={amountError ? true : undefined}
            aria-describedby={amountError ? "bridge-amount-error" : undefined}
          />
          {amountError && (
            <p id="bridge-amount-error" role="alert" className="text-xs text-danger">
              {amountError}
            </p>
          )}
        </div>

        <div className="rounded-lg border border-border/60 bg-card/30 p-3 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>Destination</span>
            <span className="font-mono">
              {stellarAddress
                ? `${stellarAddress.slice(0, 6)}…${stellarAddress.slice(-4)}`
                : "connect Freighter"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Bridge status</span>
            <span className={deployed ? "text-success" : "text-warning"}>
              {deployed ? "live" : "not deployed"}
            </span>
          </div>
        </div>

        <Button disabled className="w-full" size="lg">
          {mode === "wrap" ? "Wrap" : "Unwrap"} unavailable
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Track deployment status in{" "}
          <a
            href="https://github.com/Zulu089017/StellarPay-Documentation"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 underline"
          >
            the documentation <ExternalLink className="h-3 w-3" />
          </a>
          .
        </p>
      </CardContent>
    </Card>
  );
}
