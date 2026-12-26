# @hone/database

Postgres schema, migrations and the stored types for a Hone deployment. Neon through the Vercel Marketplace, Drizzle for the schema. The types the rest of the code shares are inferred from the tables.

## What is stored

- `runs`: one row per agent run: id, agent, conversation id, start and end time (millisecond precision), outcome, token totals and `tracePathname`, the pointer to the full trace in private Vercel Blob.
- `steps`: one row per model call or tool call of a run: position, step id, kind, name, times, outcome and, for model steps, token counts.
- `scores`: one row per judgment: run id (cascade on delete), scorer name, scorer version, label, score, `isPassing`, the judge's `reason`, token counts (`null` when the provider did not report them), model id and `judgedAt`. The key is (run id, scorer name, scorer version), so a scorer that changes keeps its old scores and judging the same run twice stores one row.

## What is not stored

No trace text: no instructions, messages, model answers, tool arguments, tool responses or failure reasons. They live in the Blob trace only. Rows hold what the dashboard lists and filters. The one exception is `scores.reason`: model text written by the judge after reading a run, which may quote it. It is never indexed and never logged.

## API

- `openDatabase(databaseUrl)`: Neon over WebSockets (`neon-serverless`), because `insertRun` needs a real transaction and `neon-http` has none.
- `insertRun(database, { run, tracePathname })`: the run and all its steps, or nothing. Inserting the same run id again does nothing.
- `listRuns(database, { limit, before? })`: newest first. Pass the last row of a page as `before` to get the next page.
- `findRun(database, runId)`: one run or `undefined`.
- `insertScore(database, score)`: stores a score, does nothing when the run, scorer name and scorer version already have one. Returns whether it inserted.
- `hasScore(database, { runId, scorerName, scorerVersion })`: whether that score exists.
- `listScoresOfRun(database, runId)`: the scores of a run, by scorer name, newest first within a scorer.
- `findRunsToJudge(database, { scorerName, scorerVersion, startedSince, limit })`: ids of runs started at or after `startedSince` with no score for that scorer name and version, newest first.

## Migrations

1. Change the tables in `src/runs/table.ts` or `src/scores/table.ts`.
2. `DATABASE_URL=<any postgres url> bun run generate` writes a new file in `migrations/`. Commit it with the change.
3. `DATABASE_URL=<your neon url> bun run migrate` applies pending migrations.

## Tests

`bun test ./tests`. They run against PGlite (Postgres in process) with the real migrations applied. No server, no network.
