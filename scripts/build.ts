import { $ } from "./helpers/shell.ts";
import { envPreflight } from "./helpers/env-preflight.ts";

await envPreflight();

console.log("🔨 Building TanStack Start application...");

await $`pnpm exec vite build`;

console.log("✅ Build completed successfully!");
console.log(
  `📁 Build files are in: ${process.env.NITRO_PRESET === "node_server" ? ".output/" : ".vercel/output/"}`
);
