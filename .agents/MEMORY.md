# Memory

Shared memory for every agent working on this repository. Read it at the start of a task, add to it before you finish.

How to write here:

- One dated line per fact, newest at the bottom of its section: `- 2026-12-24: ...`.
- Only what the next agent needs and cannot find in `documentation/`.
- No secrets, tokens, keys, trace contents or personal data.
- When a line becomes a rule, move it to `documentation/` and delete it here.
- Keep this file under 300 lines. Merge or delete stale lines instead of appending forever.

## State

- 2026-12-24: Phase 1 is built: `@hone/sdk`, `@hone/database`, ingest, the run screens, the connect screen and the dentist example. Never run on a real Vercel deployment, Neon, Blob or model yet: only with PGlite, a fake store and a mock model.

## Learned

- 2026-12-24: `bunfig.toml` refuses packages published less than seven days ago. If an install fails on a fresh version, pin the previous one.
- 2026-12-24: Skills were installed with `npx skills add <source> -s <skill> -a codex --copy`. The skills.sh audit was skipped because GitHub rate limited the anonymous check; the files were read by hand before committing.

- 2026-12-24: Brand files are generated: run `bun run branding` after changing `tools/branding/build.mjs`. The wordmark is Schibsted Grotesk converted to paths. The maintainer rejected a redrawn vector logo and a black tile: use `branding/source/stone.png` as is, on its transparent background.
- 2026-12-24: OpenTelemetry packages stay on the 2.12 and 0.223 line, the peer range of `@vercel/otel`. Bun picks 3.x if left alone.
- 2026-12-24: The maintainer's checkout may be in use by another session. Work in a git worktree next to it.
- 2026-12-24: `@hone/blood` has no caller until #17. Its route must list `module/nearest.wasm` in `outputFileTracingIncludes`, never tried in a Next.js build.
- 2026-12-24: Scorer files are in `packages/loop/scorers/`, parsed by `parseScorer` and `loadScorers` in `packages/loop/src/judge`. The judge model call (issue #13) must wrap the run in quotes as data and parse the label with Zod against the scorer's label names.
- 2026-12-24: Judge tests use `MockLanguageModelV4` from `ai/test`. With `Output.object`, an unparsable answer throws `NoObjectGeneratedError` carrying `usage`; `judgeRun` wraps it in `JudgeAnswerError`.
- 2026-12-24: The dashboard `src` is organized by layer (app, components, controllers, services, schemas, lib, utils). `app/connect/actions.ts` is the only `"use server"` file and wraps `controllers/connect.ts`. Tests mirror it, with shared fakes in `tests/support/`. Wiring of real collaborators lives in controllers (`createIngestCollaborators`, `openStoredRun`, `loadNewestRuns`), so `route.ts` and pages never import services.

- 2026-12-24: The GitHub screen needs `VERCEL_PROJECT_ID`, a Vercel system variable, to find Hone's own project and team. The manifest has no `name`, so GitHub asks the user for one. Nothing reads the three GitHub variables yet except the webhook route; the PEM is multi line.

- 2026-12-24: Nightly judging (#14) lives in `applications/dashboard/src/workflows` (workflow and two steps), `controllers/judging.ts` (listing and judging, collaborators injected) and `controllers/collaborators.ts` (real wiring). `next.config.ts` wraps the config with `withWorkflow` and exports the plain `nextConfiguration` for tests. The build generates `src/app/.well-known/workflow/v1/*` (self ignored); `bun run build` prints "20 steps, 1 workflow" because the SDK registers its own steps.
- 2026-12-24: To try the nightly route on a built app without Vercel: `next start` with `CRON_SECRET`, then `curl -H "Authorization: Bearer $CRON_SECRET" -H "ce-id: x" -H "ce-vssscheduledat: 2026-12-25T03:00:00Z" /api/nightly`. Set `WORKFLOW_LOCAL_DATA_DIR` to a scratch folder or the SDK writes `.workflow-data/` in the app. The local world runs steps through the app's own flow route and refuses requests without its queue key.
- 2026-12-24: A full night was never run: it needs Neon (the driver is WebSocket only, PGlite cannot stand in), a Blob store and a gateway key. The route, the proxy, the dedupe of a duplicate delivery and the workflow plumbing were tried locally, with the database unreachable, which makes the listing step fail after its retries.
- 2026-12-24: Scorer files are found with `process.cwd()` plus `../../packages/loop/scorers` (`services/scorers.ts`) and shipped by `outputFileTracingIncludes` for the flow route and `/runs/[id]`, checked in the `.nft.json` files. Whether `process.cwd()` is the app folder inside a Vercel function with root directory `applications/dashboard` is not verified.
- 2026-12-24: The `reason` of a score is model text that may quote a trace. It is shown as text on the run page and must never reach a log or an event.

## Open

- 2026-12-24: eve registers its own copy of `@ai-sdk/otel` and hides inputs and outputs in production by default. Whether `registerHone` works inside an eve project is untested.
- 2026-12-24: The connect screen follows the Vercel REST docs but has not been tried with a real token. Vercel answers 403, not 401, to an invalid token.
- 2026-12-24: A run over 4 MB after compaction is dropped by the SDK without a warning.
