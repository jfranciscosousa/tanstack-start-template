import { $ } from "./helpers/shell.ts";
// Validates environment configuration via Varlock (.env.schema).
// Usage: pnpm run validate-env [-- <varlock load flags>]
// Override per command: APP_ENV=production pnpm run validate-env

const args = process.argv.slice(2).filter(arg => arg !== "--");

await $`pnpm exec varlock load ${args}`;
