"use client";
import { Stat } from "./stat";
import { Layers, Activity, ArrowDownToLine, ArrowUpFromLine, Loader2 } from "lucide-react";
import { useStats } from "@/lib/hooks/use-spg";
import { formatUsd } from "@/lib/stellar/client";

export function StatsOverview() {
  const { stats, loading, error } = useStats();

  return (
    <div>
      <div className="grid gap-4 rounded-2xl border border-border/40 bg-card/30 p-6 backdrop-blur sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={Layers}
          label="Total Value Locked"
          value={loading && !stats ? "…" : formatUsd(stats?.tvlUsd)}
        />
        <Stat
          icon={Activity}
          label="24h Lending Volume"
          value={loading && !stats ? "…" : formatUsd(stats?.volume24hUsd)}
        />
        <Stat
          icon={ArrowDownToLine}
          label="24h Wraps"
          value={loading && !stats ? "…" : String(stats?.wraps24h ?? "—")}
        />
        <Stat
          icon={ArrowUpFromLine}
          label="24h Unwraps"
          value={loading && !stats ? "…" : String(stats?.unwraps24h ?? "—")}
        />
      </div>
      {error && (
        <p role="status" className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3" /> Live stats unavailable ({error}).
        </p>
      )}
    </div>
  );
}
