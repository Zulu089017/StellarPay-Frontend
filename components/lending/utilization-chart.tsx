"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useMarkets } from "@/lib/hooks/use-spg";

export function UtilizationChart() {
  const { markets, loading, error } = useMarkets();
  const data = markets.map((m) => ({
    asset: m.asset,
    utilization: Math.round(m.utilization * 100),
  }));

  if (loading && data.length === 0) {
    return <p className="text-sm text-muted-foreground">Loading utilization…</p>;
  }
  if (error && data.length === 0) {
    return <p className="text-sm text-danger">Utilization unavailable: {error}</p>;
  }
  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">No markets indexed yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="asset" stroke="hsl(var(--muted-foreground))" fontSize={12} />
        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} unit="%" />
        <Tooltip
          contentStyle={{
            background: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: 8,
          }}
          cursor={{ fill: "rgba(255,255,255,0.04)" }}
        />
        <Bar dataKey="utilization" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
