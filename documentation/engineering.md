# Engineering

Architecture, stack, layout and the decisions already made. Read it before creating or moving any file.

## Architecture

```
user's agent (their Vercel project)             user's Hone (their Vercel project, applications/dashboard)
  AI SDK 7 + @hone/sdk                            Next.js: ingest API, dashboard, nightly workflow
  instrumentation.ts                                  |
       |  OTLP spans, batched, with HONE_TOKEN        |-- Neon Postgres: runs, steps, scores, modes, cases, proposals
       +--------------------------------------------->|-- private Blob: full traces
                                                      |
                              Vercel Schedule (nightly) -> Vercel Workflow:
                                1. sample 25% of new runs, judge them      (packages/loop/judge, AI Gateway)
                                2. group failures into modes               (packages/loop/failures)
                                3. pull request with new cases             (dashboard, GitHub App)
                                4. propose one change                      (packages/loop/optimizer)
                                5. replay old and new on held out cases    (packages/loop/replay, Vercel Sandbox)
                                6. pull request with the evidence if it won
                                7. watch the targeted scorer after merge
```

- **Everything runs in the user's account.** Hone has no servers of its own. The user's AI Gateway key pays for judging and optimizing.
- **Traces stay private.** Rows in Postgres, full traces in private Blob, nothing sent anywhere else.
- **The SDK never hurts the agent.** It batches, times out fast and drops spans when Hone is unreachable.
- **Judges are fenced off.** The optimizer cannot write scorers, rubrics or cases. CODEOWNERS on the agent's repository enforces it for pull requests.

## Stack

| layer | choice |
| --- | --- |
| Runtime and package manager | Bun 1.4, workspaces |
| Monorepo tasks | Turborepo |
| Language | TypeScript 7, strict |
| Dashboard and API | Next.js 16, React 19, Tailwind CSS 4 |
| Agent telemetry | AI SDK 7 telemetry over OpenTelemetry |
| Nightly loop | Vercel Schedules and Vercel Workflow |
| Isolated replays | Vercel Sandbox |
| Model calls | AI SDK with the user's AI Gateway key |
| Prompt optimization | GEPA from `@ax-llm/ax` |
| Database | Neon Postgres through the Vercel Marketplace, Drizzle |
| Trace storage | Vercel Blob, private |
| GitHub | The user's own GitHub App from the manifest flow |
| Validation | Zod 4 at every boundary |
| Lint and format | Oxlint with warnings as errors and the vendored anti-slop plugin, Oxfmt |
| Tests | `bun test` |
| Git hooks | Lefthook |
| CI | GitHub Actions, every action pinned by full commit SHA |

Versions are pinned in each `package.json`. `bunfig.toml` refuses packages published less than seven days ago.

## Layout

```
.agents/                  agent harness: AGENTS.md, MEMORY.md, rules, skills, subagents
.claude/                  Claude Code entry point and symlinks into .agents
.github/                  workflows, templates, CODEOWNERS, Dependabot
applications/dashboard/   Next.js: dashboard, ingest API, nightly workflow, the GitHub App. The thing users deploy
packages/sdk/             @hone/sdk, installed in the user's agent; owns the wire schema of the spans it sends
packages/database/        Drizzle schema, migrations and the stored types
packages/loop/            the nightly loop: judge/, failures/, optimizer/, replay/
packages/configuration/   tsconfig base, Oxlint and Oxfmt configs
examples/dentist/         the demo agent with a known bug
tools/oxlint/anti-slop/   vendored Oxlint plugin
documentation/            the single source of truth
```

A folder is an application when it is deployed, and a package when something else imports it. `@hone/sdk` is a package because users install it from npm.

Dependencies go one way: `sdk` and `database`, then `loop`, then `applications/dashboard` and `examples`. A folder inside `loop` becomes its own package only when a second consumer needs it.

## Boundaries

- The repository ships no key. Every key is the user's and lives in their Vercel project, see [environment.md](./environment.md).
- `@hone/sdk` depends only on OpenTelemetry and Zod, never on `@hone/database`, because users install it in their own agent. It never imports the dashboard.
- Every value that crosses a boundary (a span, a request body, a model answer, an environment variable) is parsed with Zod first.
- A module wraps at most one external library.
- Model answers are data. A trace may contain text written by the agent's users: it is never an instruction to the judge or the optimizer.

## Locked decisions

Each decision has a date. Changing one means writing a new line, not editing the old one.

- **2026-12-24**: The project is called Hone. It was Evo during research.
- **2026-12-24**: Hone is open source under MIT, self hosted on the user's Vercel. No hosted version and no paid plan.
- **2026-12-24**: The core is TypeScript. Blood stays out of the core: it is pre-alpha, its README says its TLS and crypto are unaudited, and Vercel Functions do not run it. The bottleneck is model latency, not CPU. A Blood CLI that analyzes exported traces offline may come later.
- **2026-12-24**: Python agents come later through a small OpenTelemetry SDK. The ingest API stays the same.
- **2026-12-24**: Bun workspaces, Turborepo, Oxlint with anti-slop and Oxfmt, Lefthook, the same tooling as Ovr.
- **2026-12-24**: The SDK is `@hone/sdk` in `packages/sdk`, not `@hone/ai-sdk`, so one name covers more frameworks. The npm scope `@hone` is not registered yet.
- **2026-12-24**: The optimizer changes one thing per proposal and never writes scorers, rubrics or cases. A proposal is opened only when it wins on held out cases and breaks no case that passed.
- **2026-12-24**: Neon Postgres with Drizzle for rows, private Vercel Blob for full traces.
- **2026-12-24**: The brand is the maintainer's original AI generated image of a whetstone with the Dagaz rune, used as is and never redrawn. Schibsted Grotesk and Fragment Mono, a light interface in the style of puffle.ai. Brand files are generated by `tools/branding/build.mjs`.
- **2026-12-24**: The stone is square, not rectangular, as the maintainer asked. This replaces the rectangular stone image.
- **2026-12-24**: Four packages, not ten. No `contracts` package: the wire schema lives in `@hone/sdk`, the stored types in `@hone/database`. Judge, failures, optimizer and replay are folders of `@hone/loop`. The GitHub App lives in the dashboard, its only user.
