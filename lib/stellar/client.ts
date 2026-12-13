"use client";

import { StellarPay, manifest, type StellarSigner } from "@stellarpay/sdk";

export { manifest };

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(
  /\/$/,
  "",
);

export const STELLAR_RPC = process.env.NEXT_PUBLIC_STELLAR_RPC ?? manifest.stellar.rpc;
export const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE ?? manifest.stellar.networkPassphrase;

export const ASSETS = ["XLM", "USDC"] as const;
export type Asset = (typeof ASSETS)[number];

export const BASE_UNITS_DECIMALS = 7;

/** Build a wallet-backed client. `signer` must be the connected Freighter account. */
export function createStellarPay(signer: StellarSigner, address: string): StellarPay {
  return new StellarPay({
    stellar: {
      rpc: STELLAR_RPC,
      networkPassphrase: NETWORK_PASSPHRASE,
      contracts: manifest.stellar.contracts,
      signer,
      address,
      marketAssets: [...ASSETS],
    },
    evm: {
      ethereum: {
        rpc: process.env.NEXT_PUBLIC_ETHEREUM_RPC ?? "https://eth.llamarpc.com",
        bridgeAddress:
          manifest.evm.ethereum?.bridge ?? "0x0000000000000000000000000000000000000000",
      },
      polygon: {
        rpc: process.env.NEXT_PUBLIC_POLYGON_RPC ?? "https://polygon-rpc.com",
        bridgeAddress: manifest.evm.polygon?.bridge ?? "0x0000000000000000000000000000000000000000",
      },
    },
    api: API_BASE,
  });
}

/** Parse a user-entered decimal token amount into 7-decimal base units. */
export function toBaseUnits(input: string): bigint {
  const value = input.trim();
  if (!/^\d+(\.\d{1,7})?$/.test(value)) {
    throw new Error("Enter a positive amount with at most 7 decimal places");
  }
  const [whole, frac = ""] = value.split(".");
  const padded = (frac + "0".repeat(BASE_UNITS_DECIMALS)).slice(0, BASE_UNITS_DECIMALS);
  const units = BigInt(whole) * 10n ** BigInt(BASE_UNITS_DECIMALS) + BigInt(padded);
  if (units <= 0n) throw new Error("Amount must be greater than zero");
  return units;
}

/** Format 7-decimal base units for display, trimming trailing zeros. */
export function formatToken(
  raw: string | bigint | number,
  maxDecimals = BASE_UNITS_DECIMALS,
): string {
  let value: bigint;
  try {
    value = BigInt(raw as string | bigint | number);
  } catch {
    return "—";
  }
  const negative = value < 0n;
  if (negative) value = -value;
  const scale = 10n ** BigInt(BASE_UNITS_DECIMALS);
  const whole = value / scale;
  const frac = (value % scale).toString().padStart(BASE_UNITS_DECIMALS, "0").slice(0, maxDecimals);
  const trimmed = frac.replace(/0+$/, "");
  const text = trimmed ? `${whole}.${trimmed}` : whole.toString();
  return negative ? `-${text}` : text;
}

export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: value >= 1_000_000 ? "compact" : "standard",
    maximumFractionDigits: value >= 1 ? 0 : 2,
  }).format(value);
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${(value * 100).toFixed(2)}%`;
}

export function explorerTxUrl(
  hash: string,
  kind: "stellar" | "evm" = "stellar",
  chainId?: number,
): string {
  if (kind === "stellar") return `https://stellar.expert/explorer/testnet/tx/${hash}`;
  if (chainId === 137) return `https://polygonscan.com/tx/${hash}`;
  return `https://etherscan.io/tx/${hash}`;
}
