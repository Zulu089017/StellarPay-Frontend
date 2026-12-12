"use client";

import { useMemo } from "react";
import type { StellarPay } from "@stellarpay/sdk";
import { useWallet } from "@/components/wallet/wallet-provider";
import { createStellarPay } from "@/lib/stellar/client";

/** SDK client bound to the connected Freighter wallet, or null when disconnected. */
export function useStellarPay(): { client: StellarPay | null; address: string | null } {
  const { account, signTransaction } = useWallet();

  const client = useMemo(() => {
    if (!account || account.kind !== "freighter") return null;
    return createStellarPay(
      {
        publicKey: () => account.publicKey,
        signTransaction: (xdr, opts) => signTransaction(xdr, opts),
      },
      account.publicKey,
    );
  }, [account, signTransaction]);

  return {
    client,
    address: account?.kind === "freighter" ? account.publicKey : null,
  };
}
