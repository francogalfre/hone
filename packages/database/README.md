# @hone/database

Postgres schema, migrations and the stored types for a Hone deployment. Neon through the Vercel Marketplace, Drizzle for the schema. The types the rest of the code shares are inferred from the tables.

## What is stored

- `runs`: one row per agent run: id, agent, conversation id, start and end time (millisecond precision), outcome, token totals and `tracePathname`, the pointer to the full trace in private Vercel Blob.
- `steps`: one row per model call or tool call of a run: position, step id, kind, name, times, outcome and, for model steps, token counts.

## What is not stored

No trace text: no instructions, messages, model answers, tool arguments, tool responses or failure reasons. They live in the Blob trace only. Rows hold what the dashboard lists and filters.

## API

- `openDatabase(databaseUrl)`: Neon over WebSockets (`neon-serverless`), because `insertRun` needs a real transaction and `neon-http` has none.
- `insertRun(database, { run, tracePathname })`: the run and all its steps, or nothing. Inserting the same run id again does nothing.
- `listRuns(database, { limit, before? })`: newest first. Pass the last row of a page as `before` to get the next page.
- `findRun(database, runId)`: one run or `undefined`.

## Migrations

1. Change the tables in `src/runs/table.ts`.
2. `DATABASE_URL=<any postgres url> bun run generate` writes a new file in `migrations/`. Commit it with the change.
3. `DATABASE_URL=<your neon url> bun run migrate` applies pending migrations.

## Tests

`bun test ./tests`. They run against PGlite (Postgres in process) with the real migrations applied. No server, no network.
