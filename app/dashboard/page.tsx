import { MarketsTable } from "@/components/lending/markets-table";
import { UtilizationChart } from "@/components/lending/utilization-chart";
import { EventFeed } from "@/components/events/event-feed";
import { StatsOverview } from "@/components/dashboard/stats-overview";
import { LiquidationMonitor } from "@/components/lending/liquidation-monitor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Protocol Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live contract totals, indexed markets, and activity on Stellar Testnet.
          </p>
        </div>
      </div>

      <StatsOverview />

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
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

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Live activity</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <EventFeed limit={20} compact />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Positions at risk</CardTitle>
          </CardHeader>
          <CardContent>
            <LiquidationMonitor compact />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
