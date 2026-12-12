import { MarketsTable } from "@/components/lending/markets-table";
import { UtilizationChart } from "@/components/lending/utilization-chart";
import { StatsOverview } from "@/components/dashboard/stats-overview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AnalyticsPage() {
  return (
    <div className="container py-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold tracking-tight">Protocol Analytics</h1>
        <p className="mt-2 text-muted-foreground">
          On-chain contract totals and indexed utilization on Stellar Testnet.
        </p>

        <div className="mt-8">
          <StatsOverview />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Markets</CardTitle>
            </CardHeader>
            <CardContent>
              <MarketsTable />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Utilization</CardTitle>
            </CardHeader>
            <CardContent>
              <UtilizationChart />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
