import nextVitals from "eslint-config-next/core-web-vitals";
import { globalIgnores } from "eslint/config";

// Mount-time data fetching (poll + initial load) and the client-only
// localStorage restore intentionally set state from effects. React's
// `set-state-in-effect` rule targets cascading render bugs, but these effects
// subscribe to external systems / restore after hydration, which is the
// supported escape hatch. Scoped to the files using that pattern.
const mountTimeDataLoaders = {
  files: [
    "lib/hooks/use-spg.ts",
    "components/lending/borrow-card.tsx",
    "components/lending/position-card.tsx",
    "components/wallet/wallet-provider.tsx",
  ],
  rules: {
    "react-hooks/set-state-in-effect": "off",
  },
};

const config = [
  ...nextVitals,
  {
    rules: {
      "@next/next/no-img-element": "warn",
      "react/no-unescaped-entities": "off",
    },
  },
  mountTimeDataLoaders,
  globalIgnores([
    "node_modules/**",
    ".next/**",
    "dist/**",
    "coverage/**",
    "vendor/**",
    "next-env.d.ts",
  ]),
];

export default config;
