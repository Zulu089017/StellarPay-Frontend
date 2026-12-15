import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// Only set NEXT_PUBLIC_SITE_URL to a domain this project controls. Without it
// we fall back to the deployment URL, which is always reachable.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "StellarPay — Lending on Stellar",
    template: "%s | StellarPay",
  },
  description:
    "Supply collateral, borrow against it, and track positions on Stellar Testnet. Soroban smart contracts, sub-cent fees, 5-second finality.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "StellarPay",
    title: "StellarPay — Lending on Stellar",
    description:
      "The fastest way to lend and borrow on Stellar. Supply, borrow, and monitor positions on Testnet.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "StellarPay — Lending settled on Stellar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "StellarPay — Lending on Stellar",
    description:
      "Supply, borrow, and monitor positions on Stellar Testnet. Sub-5s finality, sub-cent fees.",
    images: [{ url: "/twitter-card.png", width: 1200, height: 628, alt: "StellarPay" }],
    creator: "@stellar_pay",
  },
  other: {
    "fc:frame": "vNext",
    "fc:frame:image": "/og-image.png",
    "fc:frame:image:aspect_ratio": "1.91:1",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased min-h-screen`}>
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            <div
              role="alert"
              className="border-b border-warning/40 bg-warning/10 px-4 py-2 text-center text-xs text-warning"
            >
              Stellar Testnet preview — unaudited software. Do not use real funds.
            </div>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-border/40 py-8 text-sm text-muted-foreground">
              <div className="container flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
                <p>© 2026 StellarPay. Built on Stellar.</p>
                <p>
                  Powered by Soroban · Stellar Testnet ·{" "}
                  <a
                    className="hover:text-primary"
                    href="https://github.com/Zulu089017/StellarPay-Frontend"
                  >
                    GitHub
                  </a>
                </p>
              </div>
            </footer>
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
