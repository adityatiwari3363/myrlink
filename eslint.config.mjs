import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import security from "eslint-plugin-security";
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  security.configs.recommended,
  globalIgnores([
    ".next/**",
    ".next-cache-*/**",
    "node_modules/**",
    "playwright-report/**",
    "test-results/**",
    ".local/**",
    ".next-phase1*/**",
    ".phase1-review/**",
    "services/**/node_modules/**",
    "services/**/dist/**",
  ]),
]);
