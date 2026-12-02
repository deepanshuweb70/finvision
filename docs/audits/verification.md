# Verification record

Last recorded locally: 2026-12-02.

| Check | Result | Evidence / note |
|---|---|---|
| TypeScript production build | Pass | `npm run build`; Vite produced a 441.30 kB initial JS chunk and a 183.76 kB lazy page chunk. |
| Lint | Pass | `npm run lint`. |
| Vitest coverage | Pass | 6 tests; 100% statements/functions/lines and 90% branches across portfolio helpers and finance store. |
| Storybook static build | Pass | `npm run build-storybook`; output is `storybook-static/` and CI uploads it. |
| Playwright E2E and axe | Pending successful browser run | Tests are configured for portfolio/theme/symbol flows, WCAG axe scans, and 375/768/1440 widths. Local Chromium launch was blocked by this macOS sandbox; CI installs Chromium on Linux and runs the suite. |
| Lighthouse desktop report | Pending successful browser run | CI runs `npm run lighthouse`; report files are uploaded as `lighthouse-report`. Local Chrome could not open its debugging port in this macOS sandbox. No score is claimed until the report exists. |
| Vercel deployment | Configured, deployment status not independently confirmed in this workspace | `vercel.json` sets build/output/SPA fallback. Import the GitHub repo in Vercel or use its already-connected project. |
| Five-minute demo video | Not recorded | This is a presentation recording task, not a generated project artifact. |

Production dependency audit (`npm audit --omit=dev`) reported zero vulnerabilities. Full development dependency audit reports four moderate transitive advisories under Storybook's React docgen dependency; npm reports no automatic fix. No high or critical advisories were reported.
