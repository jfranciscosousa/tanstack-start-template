# Runtime and dependency maintenance

## Runtimes and build

- Node.js is the runtime and pnpm is the package manager. `mise.toml` pins Node.js `26.15.1`, pnpm `12.31.0`, and PostgreSQL. Node.js runs the TypeScript scripts directly. `zx` runs their shell commands. `tsrs` checks types.
- To update a version, change `mise.toml`, `packageManager` in `package.json`, and the Node.js version in `.github/workflows/ci.yml` together. Keep `packageManager` in `.deepsec/package.json` equal too. Node.js 26.15.0 and earlier have [CVE-2026-143945](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability).
- Vercel selects Node.js `26.x` from `package.json` (`engines.node`). Recorded 2026-12-18.
- Match the CI PostgreSQL image tag to the version in `mise.toml`. The local Vercel build selects `nodejs26.x`. Check the build output when changing the Node major version. The local build does not verify hosted settings or behavior.
- The [previous maintenance PR #25](https://github.com/jfranciscosousa/tanstack-start-template/pull/25) created a successful Vercel preview deployment. Check preview settings before publishing a review branch. `vercel.json` uses `pnpm run build`, not the `build:prod` script that runs migrations.

## Version holds

Last checked 2026-12-31:

- Keep `drizzle-orm` and `drizzle-kit` on the same release. The latest 1.0 build is `1.0.0-rc.6`. `pnpm run db generate` found no schema changes. Move to stable when Drizzle 1.0 ships.
- `nitro` is pinned to `3.0.26122300`, a stable-format release. `3.0.26123000` was younger than the `minimumReleaseAge` of 24 hours. Update it in the next run. Keep the pin exact.
- `@tanstack/*` router and start packages and `@vitejs/plugin-react` use exact versions.

## Dependency audits

On 2026-12-31, `pnpm audit` found 0 advisories in the app before and after the update. GitHub reported Dependabot alerts disabled (HTTP 403). `.deepsec` is a separate local-only workspace. It had 42 findings before and has 36 after (22 high, 10 moderate, 4 low, no critical). The remaining findings are transitive and do not affect the deployed app.

| Remaining Deepsec finding                                                                                                                                                                 | When to recheck                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `tar` 7.5.24 through Deepsec: [33 advisories](https://github.com/advisories?query=ecosystem%3Anpm+affects%3Atar)                                                                          | Deepsec accepts `tar` 8.2.1 or later, or `tar` fixes the findings in 7.x.             |
| `minimatch` 10.2.6 through Deepsec: [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | Deepsec accepts `minimatch` 11.0.8 or later.                                          |
| `zod` 3.24.4 through `@vercel/sandbox` 1.x: [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)                                                                      | Deepsec accepts a Sandbox release with Zod 4. No patched Zod 3 release was available. |

Remove the `.deepsec` overrides for `semver` 7.8.6, `cross-spawn` 7.1.2, `minimatch` 11.0.31, and Zod 4.6.6 when `pnpm audit` no longer reports their affected dependency paths without them. Rechecked on 2026-12-31, one at a time: removing the `semver`, `cross-spawn`, or `minimatch` override adds findings (`cross-spawn` adds a critical one). Removing the Zod 4 override keeps the count but selects affected Zod 4.1.11.

## Isolated checks

- For E2E tests, set `E2E_PORT` and point `BETTER_AUTH_URL` to `http://localhost:<E2E_PORT>`. The setup resets the database named in `DATABASE_URL`. Use a throwaway local database and drop it after the tests.
- Playwright allows 120 seconds for the first Nitro render on a cold start. The 30-second limit timed out twice on the 2026-11-18 baseline; all 13 Chromium tests passed with the longer limit and an isolated port.
- E2E tests use native Playwright queries. `@playwright-testing-library/test` is archived and breaks with Playwright 1.64 and later. Do not add it back.
- On 2026-12-17 (earlier run), with Node.js 26.15.1, frozen installs, lint, formatting, type checks, the local Vercel build (`nodejs26.x`), 69 Vitest tests, 9 script tests, 2 skill tests, and 13 Chromium tests passed. The baseline signup test failed once and passed on retry; the final run passed without retries. Hosted CI, live deployment, and paid Deepsec scans did not run.
