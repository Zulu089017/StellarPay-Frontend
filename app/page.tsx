import Link from "next/link";
import {
  ArrowRight,
  Waypoints,
  Shield,
  Zap,
  Activity,
  ArrowDown,
  Check,
  TrendingUp,
  Lock,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EventFeedPreview } from "@/components/events/event-feed-preview";
import { StatsOverview } from "@/components/dashboard/stats-overview";
import { LiveTicker } from "@/components/events/live-ticker";

const features = [
  {
    icon: Waypoints,
    title: "On-chain collateral vault",
    desc: "Collateral is custodied by a Soroban vault contract. Positions, debt, and health factors are read directly from the chain.",
    highlight: "Soroban",
  },
  {
    icon: Shield,
    title: "Automated liquidations",
    desc: "Liquidations are permissionless and settled atomically on Soroban using the vault's liquidation threshold.",
    highlight: "On-chain",
  },
  {
    icon: Zap,
    title: "Sub-cent transactions",
    desc: "Stellar's consensus keeps fees near $0.000005 per transaction, so small positions remain economical.",
    highlight: "~$0.000005/tx",
  },
  {
    icon: TrendingUp,
    title: "Dynamic rate model",
    desc: "A kinked interest-rate curve adjusts automatically with utilization. Suppliers earn more when demand is high.",
    highlight: "Adaptive rates",
  },
  {
    icon: Lock,
    title: "Non-custodial",
    desc: "Assets are held in Soroban smart contracts, not by a centralized custodian. You keep control of your keys.",
    highlight: "Self-custody",
  },
  {
    icon: Activity,
    title: "Real-time streaming",
    desc: "Indexed lending events are streamed over WebSocket to the dashboard, history, and SDK.",
    highlight: "Live events",
  },
];

const steps = [
  {
    step: "01",
    title: "Connect Freighter",
    desc: "Link your Freighter wallet on Stellar Testnet. No KYC, no sign-up.",
  },
  {
    step: "02",
    title: "Supply collateral",
    desc: "Deposit XLM or USDC into the Soroban collateral vault and start earning supply APY.",
  },
  {
    step: "03",
    title: "Borrow & leverage",
    desc: "Borrow against your collateral at the pool's LTV limit, priced by the on-chain oracle.",
  },
  {
    step: "04",
    title: "Repay & withdraw",
    desc: "Repay debt and withdraw collateral at any time from the position panel.",
  },
];

const faqs = [
  {
    q: "What is StellarPay?",
    a: "StellarPay is a Soroban lending protocol on Stellar Testnet. You supply collateral, borrow assets, and monitor health factors — every position and rate is read from deployed contracts.",
  },
  {
    q: "Is the bridge live?",
    a: "No. The EVM bridge and attester set are not deployed on Stellar Testnet yet, so wrap and unwrap are disabled in the UI. Cross-chain support remains on the roadmap.",
  },
  {
    q: "Is the protocol audited?",
    a: "No formal third-party audit has been completed. The code is testnet software: do not use real funds or mainnet assets.",
  },
  {
    q: "What assets can I supply and borrow?",
    a: "The UI targets XLM and USDC on Stellar Testnet. Additional assets can only be enabled once they are configured in the lending pool and vault.",
  },
];

export default function Home() {
  return (
    <div className="relative">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-border/40">
        <div className="absolute inset-0 bg-hero-grid bg-[size:64px_64px] opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-stellar/10 blur-[128px]" />
        <div className="absolute -bottom-40 left-0 h-[500px] w-[500px] rounded-full bg-polygon/10 blur-[128px]" />

        <div className="container relative py-24 lg:py-36">
          <div className="mx-auto max-w-4xl text-center animate-fade-in">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/40 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur">
              <span className="h-2 w-2 animate-pulse-glow rounded-full bg-stellar" />
              Live on Stellar Testnet
              <span className="mx-1 text-border">|</span>
              <span>Testnet preview</span>
            </div>

            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              The fastest way to <span className="text-gradient">lend and borrow</span> on Stellar.
            </h1>
            <p className="mt-6 text-balance text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Supply collateral, borrow against it, and earn with sub-cent fees and 5-second
              finality — powered by Soroban smart contracts on Stellar Testnet.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="group h-12 px-8 text-base">
                <Link href="/lend">
                  Launch app
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-8 text-base">
                <Link href="/dashboard">Explore dashboard</Link>
              </Button>
            </div>
          </div>

          <div className="mt-20">
            <StatsOverview />
          </div>
        </div>
      </section>

      <LiveTicker />

      {/* ── How It Works ── */}
      <section className="border-b border-border/40 py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
            <p className="mt-4 text-muted-foreground">
              Four simple steps to start lending and borrowing on Stellar Testnet.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.step} className="relative flex flex-col items-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-xl font-bold text-primary">
                  {s.step}
                </div>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
                {i < steps.length - 1 && (
                  <ArrowDown className="mt-4 hidden h-5 w-5 text-border lg:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="border-b border-border/40 py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Built for on-chain lending
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every primitive you expect from a modern lending protocol, engineered for
              Stellar&apos;s performance.
            </p>
          </div>
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card
                key={f.title}
                className="group relative overflow-hidden transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <CardHeader>
                  <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                    <f.icon className="h-6 w-6" />
                  </div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">{f.title}</CardTitle>
                    <Badge variant="outline" className="text-[10px]">
                      {f.highlight}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm leading-relaxed">{f.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live Feed + CTA ── */}
      <section className="border-b border-border/40 py-24">
        <div className="container">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                See every lending action, live.
              </h2>
              <p className="mt-4 text-muted-foreground">
                Powered by Stellar RPC and our own indexer. Watch supplies, borrows, repayments, and
                liquidations land on-chain in real-time.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/liquidations">Liquidation monitor</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/dashboard">Full dashboard</Link>
                </Button>
              </div>
            </div>
            <EventFeedPreview />
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="border-b border-border/40 py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>
          <div className="mx-auto mt-16 max-w-2xl divide-y divide-border/40">
            {faqs.map((faq) => (
              <details key={faq.q} className="group py-5">
                <summary className="flex cursor-pointer items-center justify-between text-lg font-medium">
                  {faq.q}
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24">
        <div className="container">
          <div className="relative mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border/40 bg-card/40 p-12 text-center backdrop-blur">
            <div className="absolute inset-0 bg-gradient-to-br from-stellar/5 via-transparent to-polygon/5" />
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to start lending?
              </h2>
              <p className="mt-4 text-muted-foreground">
                Supply your first asset on Stellar Testnet. No KYC, no minimum deposit.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="group h-12 px-8">
                  <Link href="/lend">
                    Launch app
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-8">
                  <Link href="/dashboard">View dashboard</Link>
                </Button>
              </div>
              <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Check className="h-3.5 w-3.5 text-solana" /> No KYC
                </span>
                <span className="flex items-center gap-1">
                  <Check className="h-3.5 w-3.5 text-solana" /> No minimum
                </span>
                <span className="flex items-center gap-1">
                  <Check className="h-3.5 w-3.5 text-solana" /> 5-second finality
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
