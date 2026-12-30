#!/usr/bin/env node

import { existsSync } from "fs";

import { $ } from "./helpers/shell.ts";
import { loadEnv } from "./helpers/env.ts";

process.env.NODE_ENV = "test";
process.env.APP_ENV ??= "test";

if (!process.env.CI && !existsSync(".env.test")) {
  console.error(
    "❌ .env.test not found. Copy .env.test.sample to .env.test and configure it."
  );
  process.exit(1);
}

await loadEnv();

const args = process.argv.slice(2);
const useWatch = args.includes("--watch");
const filteredArgs = args.filter(arg => arg !== "--watch");

const vitestArgs = [useWatch ? "" : "run", ...filteredArgs].filter(Boolean);
console.log(`> vitest ${vitestArgs.join(" ")}`);

const testDatabaseUrl = process.env.DATABASE_URL;
if (!testDatabaseUrl) throw new Error("DATABASE_URL is not set");
const testDatabaseName = new URL(testDatabaseUrl).pathname.replace(/^\//, "");

await $`pnpm run db:reset --force-reset ${testDatabaseName}`;
await $`pnpm exec vitest ${vitestArgs}`;
