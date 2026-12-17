# Runtime and dependency maintenance

## Runtimes and build

- Bun is the runtime and package manager. `.tool-versions`, GitHub Actions, and `vercel.json` track Bun canary. On 2026-12-17, `mise install bun@canary` still returned HTTP 404. Use the [Bun canary release](https://github.com/oven-sh/bun/releases/tag/canary) binary until `mise` selects the correct asset. Put it on `PATH` so the Husky hook can run. Checks used `1.5.0-canary.1+21534cb18`.
- Node.js is `26.15.1` in `.tool-versions`. CI reads it through `tool-versions-action`. No other file pins Node.js. Node.js 26.15.0 and earlier have [CVE-2026-143945](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability). Check the Vercel project's Node.js setting separately: `vercel.json` does not set it.
- Match the CI PostgreSQL image tag to the version in `.tool-versions`. The local Vercel build selects `nodejs26.x`. Check the build output when changing the Node major version. The local build does not verify hosted settings or behavior.
- The [previous maintenance PR #25](https://github.com/jfranciscosousa/tanstack-start-template/pull/25) created a successful Vercel preview deployment. Check preview settings before publishing a review branch. `vercel.json` uses `bun run build`, not the `build:prod` script that runs migrations.

## Version holds

Last checked 2026-12-17:

- Keep `drizzle-orm` and `drizzle-kit` on the same release. The latest 1.0 build is `1.0.0-rc.6`. `bun run db generate` found no schema changes. Move to stable when Drizzle 1.0 ships.
- Nitro is on `3.0.261211-rc`, the newest prerelease. Move to stable when Nitro 3.0 ships.
- `.deepsec` pins `@anthropic-ai/claude-agent-sdk` to `0.3.350`. Version `0.3.351` was less than one day old and failed pnpm's release-age rule (pnpm also added an exclude entry on its own: do not keep it). Remove the pin when the newest release passes the rule without an exclude entry.

## Dependency audits

On 2026-12-17, `bun audit` found 0 advisories before and after the update. `pnpm audit` in `.deepsec` found 26 (22 high, 4 moderate, no critical) before and after. GitHub reported Dependabot alerts disabled (HTTP 403). `.deepsec` is a separate local-only workspace. Its remaining findings are transitive and do not affect the deployed app.

| Remaining Deepsec finding                                                                                                                                                                 | When to recheck                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `tar` 7.5.24 through Deepsec: [22 advisories](https://github.com/advisories?query=ecosystem%3Anpm+affects%3Atar)                                                                          | Deepsec accepts `tar` 8.0.2 or later, or `tar` fixes the findings in 7.x.             |
| `minimatch` 10.2.6 through Deepsec: [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | Deepsec accepts `minimatch` 11.0.8 or later.                                          |
| `zod` 3.24.4 through `@vercel/sandbox` 1.x: [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)                                                                      | Deepsec accepts a Sandbox release with Zod 4. No patched Zod 3 release was available. |

Remove the `.deepsec` overrides for `cross-spawn` 7.1.2, `minimatch` 11.0.12, and Zod 4.6.6 when `pnpm audit` no longer reports their affected dependency paths without them. Rechecked on 2026-12-17, one at a time: removing the `cross-spawn` override adds a critical finding, removing the `minimatch` override adds one finding, and removing the Zod 4 override selects affected Zod 4.1.11.

## Isolated checks

- For E2E tests, set `E2E_PORT` and point `BETTER_AUTH_URL` to `http://localhost:<E2E_PORT>`. The setup resets the database named in `DATABASE_URL`. Use a throwaway local database and drop it after the tests.
- Playwright allows 120 seconds for the first Nitro render on a cold start. The 30-second limit timed out twice on the 2026-11-18 baseline; all 13 Chromium tests passed with the longer limit and an isolated port.
- E2E tests use native Playwright queries. `@playwright-testing-library/test` is archived and breaks with Playwright 1.64 and later. Do not add it back.
- On 2026-12-17, with Node.js 26.15.1, frozen installs, lint, formatting, type checks, the local Vercel build (`nodejs26.x`), 69 Vitest tests, 9 script tests, 2 skill tests, and 13 Chromium tests passed. The baseline signup test failed once and passed on retry; the final run passed without retries. Hosted CI, live deployment, and paid Deepsec scans did not run.
