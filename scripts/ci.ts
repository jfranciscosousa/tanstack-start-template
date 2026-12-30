import { $ } from "./helpers/shell.ts";

process.env.NODE_ENV = "test";
process.env.APP_ENV ??= "test";

console.log("🤖 Running CI pipeline...");

console.log("🔍 Running lint and formatting checks...");
await $`pnpm run lint`;
await $`pnpm run format --check`;

console.log("🔍 Running type checks...");
await $`pnpm run ts-check`;

console.log("🔨 Building the application...");
await $`pnpm run build`;

console.log("🎭 Installing Playwright browsers...");
await $`pnpm exec playwright install chromium`;

console.log("🧪 Running all tests...");
await $`pnpm run test`;

console.log("✅ CI pipeline completed successfully!");
