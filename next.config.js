/** @type {import('next').NextConfig} */

// ---------------------------------------------------------------------------
// Content-Security-Policy
//
// The policy is built from the same public env vars the browser bundle uses, so
// the allow-list cannot drift from the endpoints the app actually calls. Next.js
// injects inline bootstrap scripts and next/font injects inline styles, so
// 'unsafe-inline' is required for scripts and styles. 'unsafe-eval' is added in
// development only, because the dev overlay needs it.
// ---------------------------------------------------------------------------

function originOf(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function wsOriginOf(value) {
  const origin = originOf(value);
  if (!origin) return null;
  return origin.replace(/^http/, "ws");
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const isDev = process.env.NODE_ENV !== "production";

// Stellar RPC, Horizon and EVM RPC endpoints the dashboard talks to.
const rpcUrls = [
  process.env.NEXT_PUBLIC_STELLAR_RPC,
  process.env.NEXT_PUBLIC_HORIZON_URL,
  process.env.NEXT_PUBLIC_ETHEREUM_RPC,
  process.env.NEXT_PUBLIC_POLYGON_RPC,
  // Defaults from .env.example, kept so a missing env var cannot break the app.
  "https://soroban-testnet.stellar.org",
  "https://horizon-testnet.stellar.org",
  "https://stellar.expert",
];

const connectSources = [
  "'self'",
  originOf(apiUrl),
  wsOriginOf(apiUrl),
  ...rpcUrls.flatMap((url) => [originOf(url), wsOriginOf(url)]),
  ...(isDev ? ["ws://localhost:3000", "http://localhost:3000"] : []),
].filter(Boolean);

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src ${[...new Set(connectSources)].join(" ")}`,
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // Safari requires the legacy header name for XSS filtering off; the CSP above
  // is the real control.
  { key: "X-XSS-Protection", value: "0" },
  ...(isDev
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@stellarpay/sdk"],
  // Turbopack is the default bundler in Next 16. The SDK targets browsers; if
  // a dependency pulls a Node-only builtin, alias it here (resolveAlias)
  // rather than falling back to webpack.
  turbopack: {},
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // SEP-0001: wallets and explorers fetch /.well-known/stellar.toml
        // cross-origin (e.g. from stellar.expert, Lobstr, Freighter). It must
        // be readable from any origin and cacheable but not stale forever.
        source: "/.well-known/stellar.toml",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
