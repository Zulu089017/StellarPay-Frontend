import { BridgeWidget } from "@/components/bridge/bridge-widget";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function BridgePage() {
  return (
    <div className="container py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Cross-chain bridge</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Wrap a token from another chain into a Stellar-native wTKN — or unwrap back to your
            source chain.
          </p>
        </div>
        <BridgeWidget />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Bridge status</CardDescription>
              <CardTitle className="text-2xl">Not deployed</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              No EVM bridge or attester set is live on Stellar Testnet.
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Bridge fee</CardDescription>
              <CardTitle className="text-2xl">—</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Set by the bridge contract when deployed
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Target chains</CardDescription>
              <CardTitle className="text-2xl">2</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Ethereum · Polygon (planned)
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
