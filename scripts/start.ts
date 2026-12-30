#!/usr/bin/env node

import { existsSync } from "fs";

import { $ } from "./helpers/shell.ts";
import { loadEnv } from "./helpers/env.ts";

await loadEnv();

const SERVER_FILE = ".output/server/index.mjs";

if (!existsSync(SERVER_FILE)) {
  console.error(`❌ Server file not found: ${SERVER_FILE}`);
  console.log(
    "💡 Run 'NITRO_PRESET=node_server pnpm run build' first to build the application"
  );
  process.exit(1);
}

console.log("🚀 Starting production server...");

// Resolved-env injection can replace PORT with the build-time value.
process.env.NITRO_PORT ??= process.env.PORT ?? "3000";
await $`node .output/server/index.mjs`;
