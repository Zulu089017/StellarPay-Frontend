"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import {
  isValidEvmAddress,
  isValidStellarPublicKey,
  parseStoredAccount,
} from "@/lib/wallet-validation";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type WalletKind = "none" | "freighter" | "ethereum";
export type Network = "testnet" | "mainnet";

export interface StellarAccount {
  kind: "freighter";
  publicKey: string;
  network: Network;
}

export interface EvmAccount {
  kind: "ethereum";
  address: string;
  chainId: number;
}

export type WalletAccount = StellarAccount | EvmAccount;

export interface WalletState {
  account: WalletAccount | null;
  isConnecting: boolean;
  error: string | null;
  connectFreighter: () => Promise<void>;
  connectEvm: () => Promise<void>;
  disconnect: () => void;
  signTransaction: (
    xdr: string,
    opts?: { networkPassphrase?: string; address?: string },
  ) => Promise<string>;
  getNetwork: () => Promise<Network>;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const WalletContext = createContext<WalletState | null>(null);

const STORAGE_KEY = "spg:wallet";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function _isFreighterInstalled(): boolean {
  return !!(window as any).freighterApi;
}

function _isEvmInstalled(): boolean {
  return !!(window as any).ethereum;
}

function persist(account: WalletAccount | null) {
  if (account) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function restore(): WalletAccount | null {
  try {
    return parseStoredAccount(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function unwrap<T>(value: T | { [k: string]: unknown }, key: string): T {
  if (value && typeof value === "object" && key in (value as object)) {
    return (value as Record<string, unknown>)[key] as T;
  }
  return value as T;
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function WalletProvider({ children }: { children: ReactNode }) {
  // Restore after mount: localStorage is unavailable during SSR and reading it
  // in the useState initializer causes a hydration mismatch.
  const [account, setAccount] = useState<WalletAccount | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAccount(restore());
  }, []);

  // ── Freighter ─────────────────────────────────────────────────────

  const connectFreighter = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const api = (window as any).freighterApi;
      if (!api)
        throw new Error("Freighter wallet not detected. Please install the Freighter extension.");

      if (api.setAllowed) await api.setAllowed();
      const publicKey = unwrap<string>(await api.getPublicKey(), "publicKey");
      if (!isValidStellarPublicKey(publicKey)) {
        throw new Error("Freighter returned an invalid Stellar public key.");
      }

      const rawNetwork = api.getNetwork ? await api.getNetwork() : "TESTNET";
      const networkName = String(unwrap<string>(rawNetwork, "network") ?? rawNetwork);
      const network: Network = /PUBLIC|MAINNET/i.test(networkName) ? "mainnet" : "testnet";
      if (network !== "testnet") {
        throw new Error(
          "StellarPay is deployed on Stellar Testnet only. Switch Freighter to Testnet.",
        );
      }

      const acc: StellarAccount = { kind: "freighter", publicKey, network };
      setAccount(acc);
      persist(acc);
    } catch (err: any) {
      setError(err.message ?? "Failed to connect Freighter");
      setAccount(null);
      persist(null);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  // ── EVM ───────────────────────────────────────────────────────────

  const connectEvm = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const eth = (window as any).ethereum;
      if (!eth) throw new Error("No EVM wallet detected. Please install MetaMask or similar.");

      const accounts: string[] = await eth.request({ method: "eth_requestAccounts" });
      if (!accounts.length) throw new Error("No accounts authorized.");
      if (!isValidEvmAddress(accounts[0])) {
        throw new Error("Wallet returned an invalid EVM address.");
      }

      const chainId: string = await eth.request({ method: "eth_chainId" });
      const parsedChainId = parseInt(chainId, 16);
      if (!Number.isInteger(parsedChainId) || parsedChainId <= 0) {
        throw new Error("Wallet returned an invalid chain id.");
      }
      const acc: EvmAccount = {
        kind: "ethereum",
        address: accounts[0],
        chainId: parsedChainId,
      };
      setAccount(acc);
      persist(acc);
    } catch (err: any) {
      setError(err.message ?? "Failed to connect EVM wallet");
      setAccount(null);
      persist(null);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  // ── Disconnect ────────────────────────────────────────────────────

  const disconnect = useCallback(() => {
    setAccount(null);
    setError(null);
    persist(null);
  }, []);

  // ── Sign transaction (Freighter) ──────────────────────────────────

  const signTransaction = useCallback(
    async (
      xdr: string,
      opts?: { networkPassphrase?: string; address?: string },
    ): Promise<string> => {
      if (!account || account.kind !== "freighter") {
        throw new Error("Freighter wallet not connected.");
      }
      const api = (window as any).freighterApi;
      if (!api?.signTransaction) {
        throw new Error("Freighter signTransaction not available.");
      }
      const result = await api.signTransaction(xdr, {
        network: account.network === "mainnet" ? "PUBLIC" : "TESTNET",
        networkPassphrase:
          opts?.networkPassphrase ??
          (account.network === "mainnet"
            ? "Public Global Stellar Network ; September 2015"
            : "Test SDF Network ; September 2015"),
        address: opts?.address ?? account.publicKey,
      });
      const signed = unwrap<string>(result, "signedTxXdr");
      if (!signed) {
        const msg = unwrap<string>(result, "error");
        throw new Error(msg || "Freighter did not return a signed transaction.");
      }
      return signed;
    },
    [account],
  );

  // ── Get network ───────────────────────────────────────────────────

  const getNetwork = useCallback(async (): Promise<Network> => {
    const api = (window as any).freighterApi;
    if (!api?.getNetwork) return "testnet";
    const raw = await api.getNetwork();
    const net = String(unwrap<string>(raw, "network") ?? raw);
    return /PUBLIC|MAINNET/i.test(net) ? "mainnet" : "testnet";
  }, []);

  // ── Effects ───────────────────────────────────────────────────────

  // Listen for EVM account / chain changes
  useEffect(() => {
    const eth = (window as any).ethereum;
    if (!eth?.on) return;

    const handleAccounts = (accts: string[]) => {
      if (!accts.length) disconnect();
      else if (account?.kind === "ethereum" && isValidEvmAddress(accts[0])) {
        const updated = { ...account, address: accts[0] };
        setAccount(updated);
        persist(updated);
      }
    };
    const handleChain = () => {
      // Re-connect to refresh chainId
      if (account?.kind === "ethereum") connectEvm();
    };

    eth.on("accountsChanged", handleAccounts);
    eth.on("chainChanged", handleChain);
    return () => {
      eth.removeListener("accountsChanged", handleAccounts);
      eth.removeListener("chainChanged", handleChain);
    };
  }, [account, connectEvm, disconnect]);

  // ── Render ────────────────────────────────────────────────────────

  return (
    <WalletContext.Provider
      value={{
        account,
        isConnecting,
        error,
        connectFreighter,
        connectEvm,
        disconnect,
        signTransaction,
        getNetwork,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within <WalletProvider>");
  return ctx;
}
