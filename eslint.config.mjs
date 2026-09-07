import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // Vendored interior.dev components (copy-paste by design — the project
    // publishes no package) and the React Bits below share a problem: both are
    // kept close to upstream so they can be re-pulled, and both use
    // sync-on-prop refs and effect setState that this project's stricter React
    // rules reject. The relaxation stops at these two directories; everything
    // we write ourselves is still held to the full rule set.
    files: ["src/components/interior/**"],
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/preserve-manual-memoization": "off",
    },
    linterOptions: { reportUnusedDisableDirectives: false },
  },
  {
    // Vendored React Bits components (MIT + Commons Clause), pulled in via the
    // shadcn CLI and kept close to upstream so they can be re-pulled. They use
    // sync-on-prop effects that this project's stricter React rules reject; the
    // relaxation stops at this directory.
    files: ["src/components/reactbits/**"],
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
]);

export default eslintConfig;
