# StellarPay Frontend

Next.js dashboard for the StellarPay protocol: lending markets, positions,
liquidations and transaction history, with Freighter wallet connection and
transaction signing. The bridge UI is present but disabled until the EVM bridge
and attester set are deployed.

- Repository: `StellarPay-Frontend`
- Framework: Next.js 16 (App Router, Turbopack) + React 19 + TypeScript +
  TailwindCSS
- License: Apache-2.0
- Deployment target: Vercel (root directory = repository root; no project
  created yet)
- Status: **testnet, pre-audit**, no hosted deployment, bridge UI disabled

This repository contains the UI only. It reads data from the
**StellarPay-Backend** API and signs transactions against the deployed **Soroban
contracts**. It depends on **`@stellarpay/sdk`**, the only StellarPay package it
imports.

## Quick start

```bash
git clone https://github.com/Zulu089017/StellarPay-Frontend.git
cd StellarPay-Frontend
npm ci
cp .env.example .env.local      # then edit
npm run dev                     # http://localhost:3000
```

The backend must be running for data: see the StellarPay-Backend repository
(`npm run dev:api` → http://localhost:4000). The dashboard calls:

```
GET  {NEXT_PUBLIC_API_URL}/v1/markets
GET  {NEXT_PUBLIC_API_URL}/v1/stats
GET  {NEXT_PUBLIC_API_URL}/v1/positions/:user
GET  {NEXT_PUBLIC_API_URL}/v1/history/:user
GET  {NEXT_PUBLIC_API_URL}/v1/liquidatable
WS   {NEXT_PUBLIC_API_URL → ws}/v1/stream
```

## Environment variables

| Variable                                 | Purpose                                                                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                   | Public URL of the site (canonical and social metadata). Falls back to the Vercel URL                                      |
| `NEXT_PUBLIC_API_URL`                    | Backend REST base URL (WebSocket URL is derived)                                                                          |
| `NEXT_PUBLIC_STELLAR_RPC`                | Soroban JSON-RPC endpoint (`https://soroban-testnet.stellar.org`)                                                         |
| `NEXT_PUBLIC_HORIZON_URL`                | Horizon endpoint for accounts and trustlines (`https://horizon-testnet.stellar.org`). Not the same service as Soroban RPC |
| `NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE` | `Test SDF Network ; September 2015`                                                                                       |
| `NEXT_PUBLIC_STELLAR_CONTROLLER`         | Deployed `lending_controller` contract ID                                                                                 |
| `NEXT_PUBLIC_ETHEREUM_RPC` / `_BRIDGE`   | Source chain RPC + `Bridge` address (placeholder)                                                                         |
| `NEXT_PUBLIC_POLYGON_RPC` / `_BRIDGE`    | Same, Polygon                                                                                                             |

Only `NEXT_PUBLIC_*` values reach the browser. **Never put a secret key in a
`NEXT_PUBLIC_*` variable.** Wallet keys stay in the wallet extension.

The Content-Security-Policy in `next.config.js` is built from these variables at
build time. If you add a new backend, RPC or WebSocket host, set it in the env
before the build, or the browser will block the request.

The current contract ID is the 2026-11-04 testnet deployment
(`CDEVH2BOD4SMPNEORPO33A47PWN6A2IBAUETSF6U4XJ6FZ7IMMVMYZUI`). To change it,
update this repo's env and the contract records in StellarPay-Contracts; the
frontend does not read files from another repository at build time.

## The SDK dependency

`@stellarpay/sdk` is installed from `vendor/stellarpay-sdk-0.3.0.tgz`, a packed
tarball of the SDK repository. This keeps the Vercel build self-contained: no
VPN, no sibling checkout, no private registry.

Refresh it after an SDK change:

```bash
cd ../StellarPay-SDK && npm run build && cd ../StellarPay-Frontend
npm run vendor:sdk          # writes vendor/stellarpay-sdk-<version>.tgz
# update the "file:" path in package.json if the version changed
npm install
npm test && npm run build
```

When the SDK is published to npm, replace the `file:` entry with the version
range (`"@stellarpay/sdk": "^0.3.0"`) and remove `vendor/`.

## Scripts

```bash
npm run dev          # next dev
npm run build        # next build
npm start            # next start
npm run typecheck    # tsc --noEmit
npm run lint         # eslint . (flat config)
npm test             # vitest (jsdom, 36 tests)
```

## Deploy to Vercel

1. Create the Vercel project from this repository.
2. Root directory: **repository root** (this repo _is_ the app).
3. Build command: `npm run build` (already set in `vercel.json`).
4. Install command: `npm ci` (already set in `vercel.json`).
5. Add the environment variables from `.env.example` in the Vercel dashboard,
   with `NEXT_PUBLIC_API_URL` pointing at the deployed backend.
6. Deploy. Then check `https://<deployment>/` renders and
   `https://<deployment>/.well-known/stellar.toml` is served with
   `Access-Control-Allow-Origin: *`.

No Vercel project is created by this repository. Nothing is claimed as deployed
until a URL answers.

## Docker

```bash
docker build -t stellarpay-frontend:0.1.0 \
  --build-arg NEXT_PUBLIC_API_URL=https://api.example.com \
  --build-arg NEXT_PUBLIC_STELLAR_CONTROLLER=CDEVH2BOD4SMPNEORPO33A47PWN6A2IBAUETSF6U4XJ6FZ7IMMVMYZUI \
  .
docker run -p 3000:3000 stellarpay-frontend:0.1.0
```

`NEXT_PUBLIC_*` values are baked into the client bundle by `next build`, so they
must be passed as build args; `docker run --env-file` cannot change them. The
CSP is also generated at build time from the same values.

## Layout

```
app/            App Router pages: dashboard, lend, bridge, liquidations, history
components/     ui/, lending/, bridge/, events/, wallet/, layout/
lib/            stellar helpers, hooks, utils
public/         assets + .well-known/stellar.toml (SEP-0001)
tests/          vitest component tests
```

## Security

- `next.config.js` sets a Content-Security-Policy plus `nosniff`, `DENY` frame
  options, a strict referrer policy, HSTS and a restrictive Permissions-Policy.
  The CSP allow-list comes from the `NEXT_PUBLIC_*` URLs at build time.
- `/.well-known/stellar.toml` is the only cross-origin resource, and only that
  path gets `Access-Control-Allow-Origin: *`.
- CI runs typecheck, lint, tests, build, `npm audit --audit-level=high`, and
  CodeQL scanning. Dependabot opens grouped security updates weekly and tracks
  the Docker base image.
- Dependency state: Next.js 16.5.1 / React 19.3.1 / Vitest 5; `npm audit`
  reports **0 high/critical and 2 moderate** dev-tool findings as of 2026-12-31.
  Root `overrides` pin `axios` to `^1.23.0` and `ws` to `^8.23.4`.
- Wallet data is validated before use: Stellar public keys, EVM addresses and
  chain ids are checked on connect and when restoring from `localStorage`
  (`lib/wallet-validation.ts`, with tests).
- Branch protection (`main`), secret scanning, push protection, Dependabot
  alerts and read-only default workflow permissions are enabled and verified.
  `CODEOWNERS` assigns review to `@ZuLu0890`; actions are pinned to commit SHAs.
  See the
  [2026-12-31 remediation record](https://github.com/Zulu089017/StellarPay-Documentation/blob/main/security-remediation-2026-12-31.md).
- Report vulnerabilities through [`SECURITY.md`](SECURITY.md), not public
  issues. Community participation follows
  [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

## Known limitations

- No hosted deployment: the project has no domain or Vercel project yet.
- No EVM `Bridge` is deployed, so the bridge UI cannot complete a wrap.
- The Testnet contracts were built from the 2026-11-04 snapshot (soroban-sdk
  27.0.6). The current source pins 29.0.1, so on-chain behaviour may differ
  until an authorized redeploy; parity is **0/6** today. See
  [`StellarPay-Documentation/DEPLOYMENTS.md`](https://github.com/Zulu089017/StellarPay-Documentation/blob/main/DEPLOYMENTS.md)
  and
  [`release-checklist.md`](https://github.com/Zulu089017/StellarPay-Documentation/blob/main/release-checklist.md).

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## License

Apache-2.0 — see [`LICENSE`](LICENSE).
