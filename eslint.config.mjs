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
    // Cloudflare build output (OpenNext, Wrangler):
    ".open-next/**",
    // fm1-emu, copied as built (scripts/sync-emulator.mjs):
    "public/emu/**",
    // parts of files, put into that copy by the same script:
    "scripts/emulator/**",
    // the synth-firmware skill: a stand-alone kit people download, not part of the site:
    "public/skills/**",
    ".wrangler/**",
    "cloudflare-env.d.ts",
  ]),
]);

export default eslintConfig;
