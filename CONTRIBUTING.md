# Contributing to the StellarPay Frontend

## Setup

```bash
git clone https://github.com/ZuLu0890/StellarPay-Frontend.git
cd StellarPay-Frontend
npm ci
cp .env.example .env.local
npm run dev
```

## Before you open a pull request

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run format:check
```

All five must pass. Run `npm run format` to fix style. Do not skip a test or
weaken an assertion to get a green run.

## Rules

- Do not import from another StellarPay repository except `@stellarpay/sdk`.
- Never commit a secret or a `NEXT_PUBLIC_*` value that holds a private key.
- Keep the SDK dependency pinned; bump it with `npm run vendor:sdk` and include
  the tarball in the same pull request.
- Server data comes from the backend API. Do not hard-code market numbers.

## Commit messages

Conventional Commits, for example `feat(lend): show health factor warning`.
