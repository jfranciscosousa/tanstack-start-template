#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";

import { $ } from "./helpers/shell.ts";
import { question } from "./helpers/question.ts";

const TEMPLATE_NAME = "tanstack-start-template";

async function updateEnvFile(filePath: string, values: Record<string, string>) {
  let content = await readFile(filePath, "utf8");

  for (const [key, value] of Object.entries(values)) {
    const line = `${key}=${value}`;
    const pattern = new RegExp(`^${key}=.*$`, "m");

    if (pattern.test(content)) {
      content = content.replace(pattern, () => line);
    } else {
      content = `${content.trimEnd()}\n${line}\n`;
    }
  }

  await writeFile(filePath, content);
}

console.log("🚀 Setting up TanStack Start project...");

// Prompt for app name
let app_name = await question(`App name [${TEMPLATE_NAME}]: `);
app_name ||= TEMPLATE_NAME;

// Rename app in all relevant files if a new name was given
if (app_name !== TEMPLATE_NAME) {
  console.log(`✏️  Renaming app to '${app_name}'...`);
  await Promise.all(
    ["README.md", "src/lib/app-config.ts"].map(async path => {
      const content = await readFile(path, "utf8");
      await writeFile(path, content.replaceAll(TEMPLATE_NAME, app_name));
    })
  );
  console.log("✅ App renamed");
}

// Copy environment files
console.log("\n📄 Copying environment files...");
await $`cp .env.sample .env`;
await $`cp .env.test.sample .env.test`;

// Prompt for database configuration
console.log("\n📦 Database Configuration");
console.log(
  "Two databases will be created: <database-name>_dev and <database-name>_test\n"
);

const db_user = await question("PostgreSQL username: ");
const db_password = await question("PostgreSQL password: ");
const db_host =
  (await question("PostgreSQL host [localhost]: ")) || "localhost";
const db_port = (await question("PostgreSQL port [5432]: ")) || "5432";
let db_name = await question(`Database name [${app_name}]: `);
db_name ||= app_name;

if (!db_user || !db_name) {
  console.error("❌ Username and database name are required");
  process.exit(1);
}

// Construct database URLs
const dev_db_name = `${db_name}_dev`;
const test_db_name = `${db_name}_test`;

const base = db_password
  ? `postgresql://${db_user}:${db_password}@${db_host}:${db_port}`
  : `postgresql://${db_user}@${db_host}:${db_port}`;
const dev_db_url = `${base}/${dev_db_name}`;
const test_db_url = `${base}/${test_db_name}`;

const authSecret = randomBytes(32).toString("base64url");

await updateEnvFile(".env", {
  DATABASE_URL: dev_db_url,
  BETTER_AUTH_SECRET: authSecret,
  BETTER_AUTH_URL: "http://localhost:3000",
});
await updateEnvFile(".env.test", {
  DATABASE_URL: test_db_url,
  BETTER_AUTH_SECRET: authSecret,
  BETTER_AUTH_URL: "http://localhost:3001",
});

console.log("✅ Environment files configured");

// Install dependencies
console.log("\n📦 Installing dependencies...");
await $`pnpm install --frozen-lockfile`;
await $`pnpm exec playwright install chromium`;

// Apply database schema
console.log("\n🗄️  Setting up databases...");
console.log(`Creating development database: ${dev_db_name}`);
await $`PGPASSWORD=${db_password} createdb --host=${db_host} --port=${db_port} --username=${db_user} ${dev_db_name}`;

console.log(`Creating test database: ${test_db_name}`);
await $`PGPASSWORD=${db_password} createdb --host=${db_host} --port=${db_port} --username=${db_user} ${test_db_name}`;

console.log("Applying migrations to development database...");
await $`DATABASE_URL=${dev_db_url} pnpm exec drizzle-kit migrate`;

console.log("Applying migrations to test database...");
await $`DATABASE_URL=${test_db_url} pnpm exec drizzle-kit migrate`;

console.log(`\n🎉 Setup complete! Your project '${app_name}' is ready to go:`);
console.log("   ✅ Dependencies installed");
console.log("   ✅ Environment files configured");
console.log(`   ✅ Development database created: ${dev_db_name}`);
console.log(`   ✅ Test database created: ${test_db_name}`);
console.log("   ✅ Database schemas applied");
console.log("\nNext steps:");
console.log("   - Run 'scripts/dev.ts' to start the development server");
console.log("   - Run 'scripts/test.ts' to run tests");
