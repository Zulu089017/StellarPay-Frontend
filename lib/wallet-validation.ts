/** Validation helpers for wallet data before it is trusted or persisted. */

/** Stellar public key: base32, 56 chars, starts with G. */
export function isValidStellarPublicKey(value: unknown): value is string {
  return typeof value === "string" && /^G[A-Z2-7]{55}$/.test(value);
}

/** EVM address: 0x followed by 40 hex characters. */
export function isValidEvmAddress(value: unknown): value is string {
  return typeof value === "string" && /^0x[0-9a-fA-F]{40}$/.test(value);
}

/** Validate a stored wallet account shape; returns null when it is malformed. */
export function parseStoredAccount(raw: string | null):
  | {
      kind: "freighter";
      publicKey: string;
      network: "testnet";
    }
  | {
      kind: "ethereum";
      address: string;
      chainId: number;
    }
  | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (
      parsed.kind === "freighter" &&
      isValidStellarPublicKey(parsed.publicKey) &&
      parsed.network === "testnet"
    ) {
      return { kind: "freighter", publicKey: parsed.publicKey, network: "testnet" };
    }
    if (
      parsed.kind === "ethereum" &&
      isValidEvmAddress(parsed.address) &&
      typeof parsed.chainId === "number" &&
      Number.isInteger(parsed.chainId) &&
      parsed.chainId > 0
    ) {
      return { kind: "ethereum", address: parsed.address, chainId: parsed.chainId };
    }
    return null;
  } catch {
    return null;
  }
}
