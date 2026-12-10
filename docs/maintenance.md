# Runtime and dependency maintenance

## Runtimes and build

- Bun is the runtime and package manager. `.tool-versions`, GitHub Actions, and `vercel.json` track Bun canary. On 2026-12-10, `mise install bun@canary` still returned HTTP 404. Use the [Bun canary release](https://github.com/oven-sh/bun/releases/tag/canary) binary until `mise` selects the correct asset. Checks used `1.5.0-canary.1+5c59d76b9`.
- Match the CI PostgreSQL image tag to the version in `.tool-versions`. The local Vercel build selects `nodejs26.x`. Check the build output when changing the Node major version. The local build does not verify hosted settings or behavior.
- The [previous maintenance PR #25](https://github.com/jfranciscosousa/tanstack-start-template/pull/25) created a successful Vercel preview deployment. Check preview settings before publishing a review branch. `vercel.json` uses `bun run build`, not the `build:prod` script that runs migrations.

## Version holds

Last checked 2026-12-10:

- Keep `drizzle-orm` and `drizzle-kit` on the same release. The latest 1.0 build is `1.0.0-rc.6`. `bun run db up` updated the snapshots without changing migration SQL. `bun run db generate` found no schema changes. The migration command passed on both a clean local database and one already migrated with the old release. Move to stable when Drizzle 1.0 ships.
- Nitro stays on `3.0.261103-rc`. Move to stable when Nitro 3.0 ships.
- `.deepsec` pins `@anthropic-ai/claude-agent-sdk` to `0.3.339`. The Windows ARM64 packages for `0.3.340` and `0.3.341` did not pass pnpm's release-age rule. Remove the pin once all platform packages for the selected release pass the rule.

## Dependency audits

On 2026-12-10, `bun audit` went from 5 transitive Shadcn CLI advisories to 0. `pnpm audit` in `.deepsec` went from 31 to 25 (22 high, 3 moderate, no critical). GitHub reported Dependabot alerts disabled (HTTP 403). `.deepsec` is a separate local-only workspace. Its remaining findings are transitive and do not affect the deployed app.

| Remaining Deepsec finding                                                                                                                                                                 | When to recheck                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `tar` 7.5.24 through Deepsec: [22 advisories](https://github.com/advisories?query=ecosystem%3Anpm+affects%3Atar)                                                                          | Deepsec accepts `tar` 8.0.2 or later, or `tar` fixes the findings in 7.x.             |
| `minimatch` 10.2.6 through Deepsec: [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | Deepsec accepts `minimatch` 11.0.8 or later.                                          |
| `zod` 3.24.4 through `@vercel/sandbox` 1.x: [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)                                                                      | Deepsec accepts a Sandbox release with Zod 4. No patched Zod 3 release was available. |

Remove the `.deepsec` overrides for `cross-spawn` 7.1.2, `minimatch` 11.0.12, and Zod 4.6.6 when `pnpm audit` no longer reports their affected dependency paths without them. Removing the Zod 4 override still selected affected Zod 4.1.11 on 2026-12-10.

## Isolated checks

- For E2E tests, set `E2E_PORT` and point `BETTER_AUTH_URL` to `http://localhost:<E2E_PORT>`. The setup resets the database named in `DATABASE_URL`. Use a throwaway local database and drop it after the tests.
- Playwright allows 120 seconds for the first Nitro render on a cold start. The 30-second limit timed out twice on the 2026-11-18 baseline; all 13 Chromium tests passed with the longer limit and an isolated port.
- E2E tests use native Playwright queries. `@playwright-testing-library/test` is archived and breaks with Playwright 1.64 and later. Do not add it back.
- On 2026-12-10, both frozen installs, lint, formatting, type checks, the local Vercel build, 69 Vitest tests, 9 script tests, 2 skill tests, and 13 Chromium tests passed. The baseline signup test passed on retry. The final Chromium run passed without retries. Hosted CI, live deployment, and paid Deepsec scans did not run.
