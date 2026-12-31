import { describe, it, expect } from "vitest";
import {
  isValidStellarPublicKey,
  isValidEvmAddress,
  parseStoredAccount,
} from "@/lib/wallet-validation";

const VALID_G = "GCRYCZKNP7LC6EXKGKMGBBS6VDGIU5SCMFNXTESOIQUSWYBG3NDXR5YA";
const VALID_EVM = "0x52908400098527886E0F7030069857D2E4169EE7";

describe("wallet validation", () => {
  it("accepts a valid Stellar public key and rejects malformed values", () => {
    expect(isValidStellarPublicKey(VALID_G)).toBe(true);
    expect(isValidStellarPublicKey("S" + VALID_G.slice(1))).toBe(false);
    expect(isValidStellarPublicKey("GABC")).toBe(false);
    expect(isValidStellarPublicKey("<script>alert(1)</script>")).toBe(false);
    expect(isValidStellarPublicKey(null)).toBe(false);
  });

  it("accepts a valid EVM address and rejects malformed values", () => {
    expect(isValidEvmAddress(VALID_EVM)).toBe(true);
    expect(isValidEvmAddress(VALID_EVM.toLowerCase())).toBe(true);
    expect(isValidEvmAddress("0x1234")).toBe(false);
    expect(isValidEvmAddress("javascript:alert(1)")).toBe(false);
    expect(isValidEvmAddress(42)).toBe(false);
  });

  it("parses valid stored accounts and rejects tampered storage", () => {
    expect(
      parseStoredAccount(
        JSON.stringify({ kind: "freighter", publicKey: VALID_G, network: "testnet" }),
      ),
    ).toEqual({ kind: "freighter", publicKey: VALID_G, network: "testnet" });

    expect(
      parseStoredAccount(JSON.stringify({ kind: "ethereum", address: VALID_EVM, chainId: 1 })),
    ).toEqual({ kind: "ethereum", address: VALID_EVM, chainId: 1 });

    expect(
      parseStoredAccount(
        JSON.stringify({ kind: "freighter", publicKey: "not-a-key", network: "testnet" }),
      ),
    ).toBeNull();
    expect(
      parseStoredAccount(
        JSON.stringify({ kind: "freighter", publicKey: VALID_G, network: "mainnet" }),
      ),
    ).toBeNull();
    expect(
      parseStoredAccount(JSON.stringify({ kind: "ethereum", address: VALID_EVM, chainId: -1 })),
    ).toBeNull();
    expect(parseStoredAccount("{not json")).toBeNull();
    expect(parseStoredAccount(null)).toBeNull();
  });
});
