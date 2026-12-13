"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { API_BASE } from "@/lib/stellar/client";

export interface StreamEvent {
  type: "wrap" | "unwrap" | "lending" | "bridge";
  data: any;
  receivedAt: number;
}

export interface Market {
  asset: string;
  totalSupply: string;
  totalBorrow: string;
  utilization: number;
  supplyApy: number;
  borrowApy: number;
}

export interface ProtocolStats {
  source: string;
  tvlUsd: number;
  totalBorrowUsd: number;
  utilization: number;
  markets: Market[];
  volume24hUsd: number | null;
  wraps24h: number;
  unwraps24h: number;
  lendingEvents24h: number;
  updatedAt: string;
}

export interface LiquidatablePosition {
  user: string;
  healthFactor: number;
  collateral: Record<string, string>;
  debt: Record<string, string>;
  maxRepay: Record<string, string>;
  collateralValueUsd: number;
  debtValueUsd: number;
}

export interface HistoryItem {
  hash: string;
  type: "supply" | "withdraw" | "borrow" | "repay" | "liquidation" | "bridge";
  direction?: "wrap" | "unwrap";
  asset: string;
  amount: string;
  timestamp: string;
  status: string;
  chain: "stellar" | "evm";
  chainId?: number;
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    signal,
    headers: { accept: "application/json" },
  });
  if (!res.ok) {
    let detail = "";
    try {
      const body = (await res.json()) as { error?: unknown };
      detail = body.error ? `: ${JSON.stringify(body.error)}` : "";
    } catch {
      /* non-JSON error body */
    }
    throw new Error(`API ${res.status} ${res.statusText}${detail}`);
  }
  return (await res.json()) as T;
}

function usePolling<T>(path: string, intervalMs = 30_000) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const next = await apiGet<T>(path, signal);
        if (mounted.current && !signal?.aborted) {
          setData(next);
          setError(null);
        }
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        if (mounted.current) setError(err?.message ?? "Request failed");
      } finally {
        if (mounted.current) setLoading(false);
      }
    },
    [path],
  );

  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    load(controller.signal);
    const timer = setInterval(() => load(), intervalMs);
    return () => {
      mounted.current = false;
      controller.abort();
      clearInterval(timer);
    };
  }, [load, intervalMs]);

  return { data, error, loading, reload: () => load() };
}

/** Subscribes to the StellarPay WebSocket stream. Auto-reconnects with backoff. */
export function useStellarPayStream() {
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);

  useEffect(() => {
    const url = API_BASE.replace(/^http/, "ws") + "/v1/stream";
    let cancelled = false;

    const connect = () => {
      const ws = new WebSocket(url);
      wsRef.current = ws;
      ws.onopen = () => {
        reconnectAttempts.current = 0;
      };
      ws.onmessage = (msg) => {
        try {
          const parsed = JSON.parse(msg.data as string) as Omit<StreamEvent, "receivedAt">;
          // Ignore keepalive/system messages (type is not a known event type).
          if (!["wrap", "unwrap", "lending", "bridge"].includes(parsed.type)) return;
          setEvents((prev) => [{ ...parsed, receivedAt: Date.now() }, ...prev].slice(0, 200));
        } catch {
          /* ignore */
        }
      };
      ws.onclose = () => {
        if (cancelled) return;
        const delay = Math.min(30_000, 1_000 * 2 ** reconnectAttempts.current++);
        setTimeout(connect, delay);
      };
      ws.onerror = () => ws.close();
    };
    connect();

    return () => {
      cancelled = true;
      wsRef.current?.close();
    };
  }, []);

  return useMemo(() => events, [events]);
}

export function useMarkets() {
  const { data, error, loading, reload } = usePolling<Market[]>("/v1/markets");
  return { markets: data ?? [], loading, error, reload };
}

export function useStats() {
  const { data, error, loading, reload } = usePolling<ProtocolStats>("/v1/stats");
  return { stats: data, loading, error, reload };
}

export function useLiquidatable() {
  const { data, error, loading, reload } = usePolling<{ positions: LiquidatablePosition[] }>(
    "/v1/liquidatable",
    20_000,
  );
  return { positions: data?.positions ?? [], loading, error, reload };
}

export function useHistory(user: string | null) {
  const [data, setData] = useState<HistoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      if (!user) {
        setData(null);
        setError(null);
        return;
      }
      setLoading(true);
      try {
        const res = await apiGet<{ items: HistoryItem[] }>(
          `/v1/history/${encodeURIComponent(user)}?limit=100`,
          signal,
        );
        setData(res.items);
        setError(null);
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        setError(err?.message ?? "Failed to load history");
      } finally {
        setLoading(false);
      }
    },
    [user],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { items: data, loading, error, reload: () => load() };
}
