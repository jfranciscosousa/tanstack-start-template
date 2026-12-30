import { $ } from "./helpers/shell.ts";
import { loadEnv } from "./helpers/env.ts";

await loadEnv();

const args = process.argv.slice(2);

console.log(`🗄️  Running drizzle-kit ${args.join(" ")}...`);

await $`pnpm exec drizzle-kit ${args}`;
