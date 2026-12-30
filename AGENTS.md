# AGENTS.md

Production-ready TanStack Start full-stack template with session-based auth, PostgreSQL, and React 19.

Use `pnpm dlx` for one-shot tools.

## CRITICAL:

- All project operations go through `pnpm run <script>` or `scripts/` directly — never call underlying tools (vite, drizzle-kit, vitest, playwright) directly
- Run `pnpm run lint`, `pnpm run ts-check`, and `pnpm run format` on all changes ALWAYS — do not skip warnings or errors

## Skills

- Keep project guidance in `AGENTS.md` and every project skill in `.agents/skills/`.
- Write guidance that works across agent harnesses. Use shared paths instead of harness-specific copies or symlinks.
- Keep project-specific guidance outside imported skills so `pnpm run skills:update` preserves it.
- If `pnpm run skills:update` reports a failure, check the upstream skill names for a rename or removal. Migrate the directory and lock entry when a skill is renamed, then retry.

## Browser self-test

- For authenticated `agent-browser` self-tests, use `pnpm run browser:auth` to install a Better Auth session cookie before opening the app. It can create a test user or sign in with existing credentials. Follow `.agents/browser-self-test.md`. Test the login UI only when the login flow is the subject of the test.
- Generate test user data as needed. Create users through the internal services that users would eventually use. Edit the database directly only as a last resort.

## Code guidelines

- Variables should have clear simple names. Don't: `e`. Do: `event`
- All source files must use hyphen-case (kebab-case) naming except specific TanStack Router files
- Don't apply db changes directly — use `pnpm run db generate`
- Run targeted checks after changing code. Linter, formatters, tests where applicable. Focused, avoid running unrelated tests and checks for unrelated files.

[Runtime and dependency maintenance](docs/maintenance.md)
