# Code style

These rules apply to every line of TypeScript, CSS and config in this repository. Oxlint and the anti-slop plugin enforce some of them; review enforces the rest. Lint passing is the floor, not the ceiling.

The goal: a stranger can read Hone in an afternoon. Long explicit names, small functions with one job, types separated from behavior, no cleverness.

## Language

- Code, identifiers, documentation, logs and commit messages are in English. What the user hears and reads in the app follows their language.
- Never use the em dash character, anywhere. Use a comma, a colon, parentheses or two sentences.

## Files and folders

- **Every file and folder name is one lowercase word.** No hyphens, no underscores, no camelCase. Division happens through folders: `runs/list.ts`, not `runsList.ts`.
- Exceptions are names a tool mandates: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `next-env.d.ts`, `page.tsx`, `layout.tsx`, `not-found.tsx`, `error.tsx`, `route.ts`, `icon.png`, `apple-icon.png`, `README.md`, `SKILL.md`, `AGENTS.md`, `CLAUDE.md`, `MEMORY.md`.
- **300 lines per file, maximum. Aim for under 150.** Lefthook rejects longer files. Recorded fixtures and Drizzle's migration snapshots are data and exempt. When a file grows, split it into a folder of one-word modules.
- **One concept per module.** `stream.ts` exports the stream functions and their private helpers, nothing else.
- **Packages are organized by feature, then by role.** A feature is a folder. Inside it:
  - `schema.ts`: the feature's types and Zod schemas. No behavior beyond validation.
  - one-word constant modules such as `limits.ts` or `colors.ts`: named constants.
  - one module per behavior, named after what it does: `stream.ts`, `draw.ts`, `track.ts`.
  - one module per component, named after what it shows: `preview.tsx`, `ring.tsx`.
- **Applications are organized by layer, like a conventional Next.js app.** `applications/dashboard/src` holds:
  - `app/`: routes only. A page's own components live in a `components/` folder inside that page (`app/components` for the home page, `app/connect/components`), its server actions in `actions.ts` beside it. `route.ts` is thin: read the request, call a controller, return the response.
  - `components/`: components used by two or more pages.
  - `controllers/`: one module per use case. They orchestrate and receive their collaborators as parameters. Small exported functions in the same module wire the real ones for pages and routes.
  - `services/`: the only code that talks to the outside (Vercel API, Blob, the database).
  - `schemas/`: Zod schemas and types, one module per domain.
  - `lib/`: app plumbing such as the environment, access control and the ingest wire protocol.
  - `utils/`: pure helpers such as formatting and cursors.
  - `workflows/`: the only place for the `"use workflow"` and `"use step"` directives, which the Workflow SDK needs in files its build can find. A workflow file only orchestrates and imports light modules (`lib`, type imports), because it runs in a sandbox without Node.js. A step file is one thin step that builds its collaborators and calls a controller. Steps take and return ids and counts, never trace text, because the Workflow SDK stores step inputs and outputs.
  - `styles/` and `proxy.ts`. Nothing else at the top level.
- Dependencies in an application go one way: `app`, then `controllers`, then `services`, then `lib`, `schemas` and `utils`. `workflows` sits beside `app`: a controller may start a workflow, and a step calls a controller. A `"use client"` file never imports a server module. `proxy.ts` imports only light modules, never the database, Blob or the SDK.
- Aim for at most about 8 files per folder. Merge one-function files into cohesive modules of 40 to 200 lines. Module constants sit at the top of the module that uses them. One main component per file, and a tiny private subcomponent used by one component may live in its file.
- In packages, behavior modules never declare types. In every place, schema modules never perform I/O.

## Functions

- **One function does one thing.** If describing it needs "and", split it.
- **Short.** Aim for under 20 lines of body, never over 40.
- **One collaborator per function.** A function talks to at most one external thing (the database, Blob, a model). Orchestration functions call other functions and touch nothing directly.
- **A module wraps at most one external library.**
- Collaborators are passed in, never imported as globals. A function that needs the database receives a database-shaped dependency, so tests pass a fake through the same interface.
- Parameters are typed by a named type, never an inline object literal.
- Early returns over nested conditionals. Maximum two levels of nesting.
- Explicit return types on every exported function. Top-level functions use the `function` keyword.

## Spacing

Code needs air. Inside a function, one blank line separates each logical step: after a guard clause, around `try` and `catch`, between steps and before the final `return`. Lines of one step stay together. Oxfmt does not add these blank lines, write them by hand.

```ts
export async function saveIngestedRun(request: SaveIngestedRunRequest): Promise<RunId> {
  ensureIngestTokenMatches(request.token, request.expectedToken);

  const run = parseRunFromSpans(request.spans);

  return request.database.insertRun(run);
}
```

## Naming

- **Every name says exactly what the thing is or does.** `timeToFirstWordInMilliseconds`, not `latency`. `isTrackingLost`, not `lost`.
- **Long names beat short names.** No penalty for 40 characters, a real penalty for a name that needs a lookup.
- **No abbreviations.** `configuration`, not `config`. `element`, not `el`. `error`, not `err` or `e`. `response`, not `res`. Allowed: `id`, `url`, `api`, `ai`, `json`, `html`, `css`, `jpeg`, `pwa`, `fps`.
- **No filler words**: `data`, `info`, `item`, `temp`, `value`, `result`, `object`, `helper`, `util`, `manager`, `handler`, `stuff`, `thing`.
- **Booleans read as questions**: `isRunJudged`, `hasHeldOutCases`, `shouldOpenPullRequest`.
- **Functions start with a verb.** Boolean functions start with `is`, `has`, `can` or `should`.
- **Numbers carry their unit**: `timeoutInMilliseconds`, `frameWidthInPixels`.
- `camelCase` for functions and variables, `PascalCase` for types and components, `SCREAMING_SNAKE_CASE` for module constants.

## Comments

**No comments in code**, except a short header comment at the top of a file when the file cannot be understood without it. No line comments, no block comments, no JSDoc, no TODO, no `oxlint-disable`, no `@ts-ignore`, no `@ts-expect-error`. If a line seems to need a comment, the fix is a better name, a smaller function or a named constant.

Vendored code (`tools/`, `.agents/skills/`) is third party and exempt.

## Imports

- **No relative imports.** Use the package name (`@hone/configuration`) or the app alias (`@/utils/format`), never `./` or `../`.
- Groups, one blank line between them: built-ins, external packages, workspace packages, own app. `import type` for types.
- Named exports only. Default exports only where a tool demands one (`next.config.ts`, Next.js `page.tsx`, `layout.tsx`, `not-found.tsx` and `error.tsx`).
- No barrel files and no re-exports for convenience.

## Types

- **Strict.** No `any`, no type assertions (`as`, `!`, angle brackets), only `as const`.
- Parse external data at the boundary with Zod: model answers, request bodies, environment variables, anything from `fetch`. Then let types carry it.
- No `typeof` checks in the middle of the code to guess what a value is.

## React

- Function components, one per file, named after what they show.
- The React Compiler handles memoization. No `useMemo`, `useCallback` or `memo` unless a measurement says so.
- Effects only for real synchronization with something outside React (the browser, a subscription). Never to derive state.
- Styling with Tailwind classes and the theme tokens from [design.md](./design.md). No inline hex colors.

## Anti-slop

Rejected on sight:

- Defensive code with nothing to defend against, fallbacks that hide a missing value.
- Empty or swallowing `catch` blocks.
- Premature abstraction: no generic helper for one caller. Extract on the third duplicate.
- Dead code, unused parameters, "just in case" branches.
- Magic values. Any number or string with meaning is a named constant.
- `console.log`. Logs go through a named logger with an event name.
- Placeholder implementations, hardcoded fake data, `throw new Error("not implemented")`. Build the real thing or do not add it.
- **Module mocking.** No `mock.module`. Pass a fake through the real interface.

## Tests

- `bun test`. Tests live in `tests/` next to `src/` and mirror it: `src/utils/format.ts` is tested by `tests/utils/format.test.ts`. Shared fakes and fixtures live in `tests/support/`. The `.test` suffix is the one exception to one word per file, because Bun only discovers files named that way.
- Test names describe the behavior: `rejects a batch with the wrong ingest token`.
- No network in tests. Model answers come from recorded fixtures, never from a live model.
