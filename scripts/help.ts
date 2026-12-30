#!/usr/bin/env node

console.log(`
📋 Available Scripts

🔨 Build Commands:
  pnpm run build              Build the application for production
  pnpm run build:prod         Migrate + build (production deploy)
  pnpm run clean              Clean build artifacts and cache files

🚀 Development Commands:
  pnpm run dev                Start development server with hot reloading
  pnpm run start              Start production server (requires build first)

🔍 Code Quality Commands:
  pnpm run lint               Run oxlint on the codebase
  pnpm run lint --fix         Run oxlint with auto-fix
  pnpm run format             Format code with oxfmt
  pnpm run format --check     Check formatting without writing
  pnpm run ts-check           Run TypeScript type checking

🧪 Test Commands:
  pnpm run test               Run all tests (unit + e2e)
  pnpm run test:vitest        Run unit tests with Vitest
  pnpm run test:vitest --watch  Run unit tests in watch mode
  pnpm run test:e2e           Run e2e tests with database setup
  pnpm run test:e2e --ui      Run e2e tests with Playwright UI
  pnpm run test:e2e:setup     Install Playwright browsers and migrate test DB

🗄️  Database Commands:
  pnpm run db generate        Generate migration from schema changes
  pnpm run db migrate         Apply pending migrations
  pnpm run db studio          Open Drizzle Studio UI
  pnpm run db:reset --force-reset <database-name>
                          Reset a local, non-production DB. Remote DBs require
                          --allow-remote-reset and interactive verification

🌿 Worktree Commands:
  pnpm run worktree create <name>  Create and provision a new worktree
  pnpm run worktree setup          Provision an already-created worktree
  pnpm run worktree list           List worktrees and configuration issues
  pnpm run worktree delete <name>  Remove a worktree and its database

🤖 CI/CD Commands:
  pnpm run ci                 Run full CI pipeline (lint, type-check, test)
  pnpm run validate-env       Validate environment configuration

💡 Usage Examples:
  pnpm run dev                          # Start development
  pnpm run build && pnpm run start          # Build and start production
  pnpm run test:vitest --watch          # Develop with tests running
  pnpm run ci                           # Run before committing
`);
