# Engineering

Architecture, stack, layout and the decisions already made. Read it before creating or moving any file.

## Architecture

```
user's agent (their Vercel project)             user's Hone (their Vercel project, applications/dashboard)
  AI SDK 7 + @hone/sdk                            Next.js: ingest API, dashboard, nightly workflow
  one line in instrumentation.ts                      |
       |  one batch per run, with HONE_TOKEN          |-- Neon Postgres: runs, steps, scores, modes, cases, proposals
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
  src/app/                  routes, each page with its own components/ and actions.ts
  src/components/           components used by two or more pages
  src/controllers/          one module per use case: ingest, connect, runs, judging, nightly
  src/workflows/            the nightly Workflow SDK workflow and its steps
  src/services/             the outside: Vercel API, Blob, database
  src/schemas/              Zod schemas and types, one module per domain
  src/lib/                  environment, access control, ingest wire protocol, site constants
  src/utils/                pure helpers: format, cursor, compare
packages/sdk/             @hone/sdk, installed in the user's agent; owns the wire schema of the spans it sends
packages/database/        Drizzle schema, migrations and the stored types
packages/loop/            the nightly loop: judge/, failures/, optimizer/, replay/
packages/blood/           numeric kernels in Blood, compiled to WebAssembly and checked in
packages/configuration/   tsconfig base, Oxlint and Oxfmt configs
examples/dentist/         the demo agent with a known bug
tools/oxlint/anti-slop/   vendored Oxlint plugin
documentation/            the single source of truth
```

A folder is an application when it is deployed, and a package when something else imports it. `@hone/sdk` is a package because users install it from npm.

Dependencies go one way: `sdk`, `database` and `blood`, then `loop`, then `applications/dashboard` and `examples`. A folder inside `loop` becomes its own package only when a second consumer needs it.

## Boundaries

- The repository ships no key. Every key is the user's and lives in their Vercel project, see [environment.md](./environment.md).
- `@hone/sdk` depends only on OpenTelemetry, `@ai-sdk/otel` and Zod, with `ai` as a peer. Never on `@hone/database`, because users install it in their own agent. It never imports the dashboard.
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
- **2026-12-24**: Setup is one line, `export { registerHone as register } from "@hone/sdk";`, plus a connect screen that writes `HONE_URL` and `HONE_TOKEN` to the agent's project through the Vercel API. The user pastes a Vercel access token, Hone uses it for that flow and never stores it.
- **2026-12-24**: The SDK sends spans itself. Vercel Trace Drains would avoid the token, but they need a Pro plan and cost 0.50 dollars per GB, and Hone should work on Hobby.
- **2026-12-24**: The SDK uses its own private tracer provider with an always on sampler, so it never touches the user's OpenTelemetry setup and never exports their HTTP spans.
- **2026-12-24**: One batch is one run: the SDK holds the spans of a run until its root `invoke_agent` span ends and sends them once. The full trace in Blob is that batch, redacted. `@hone/sdk/trace/read` turns it into a run and its steps, for the dashboard and the judge alike.
- **2026-12-24**: The dashboard has its own password, `HONE_PASSWORD`, over HTTP Basic. Vercel's default protection leaves production domains open, and protecting them would also block ingest.
- **2026-12-24**: Redaction is TypeScript in `@hone/sdk/redact`, run by the SDK before sending and again by ingest, so both sides share one set of rules. Blood was measured there and does not help: copying each string into WebAssembly costs what the faster scan saves.
- **2026-12-24**: Blood is allowed for numeric work with no text crossing the boundary, compiled to WebAssembly with no imports. This narrows the earlier decision that kept it out of the core. The numbers are in [research.md](./research.md).
- **2026-12-24**: Postgres through the Neon WebSocket pool, because a run and its steps are written in one transaction and the HTTP driver has none. A connection is used once and closed, because one that sat idle in a frozen function is dead when it wakes up.
- **2026-12-24**: The bug of the dentist example lives in its instructions and tool texts, not in code, because Hone never changes code.
- **2026-12-24**: `@hone/blood` holds the Blood kernels, so the compiler stays away from every other package. The binary is checked in with its SHA-256, because the Vercel build has no Blood toolchain.
- **2026-12-24**: A scorer is a Markdown file: YAML front matter (`name`, `description`, `stage`, `threshold`, `sampleRate`, `labels`) and a rubric body. The threshold and sample rate live in the file, unlike Warp. Parsed strictly with Zod in `packages/loop/src/judge`; the defaults `task`, `tools` and `tone` live in `packages/loop/scorers/`.
- **2026-12-24**: `judgeRun` takes the model from its caller and reads no key, so the package never touches the environment. The model picks a label and writes a reason, reason first in the answer schema. The score and the pass or fail come from the scorer file in code. The run goes in one `<run>` block as JSON with every `<` escaped as `\u003c`, so trace text cannot close it. Its size is bounded: the longest texts are cut first with a visible marker, and the middle of a run with many steps is left out.
- **2026-12-24**: `judgeRun` throws `JudgeModelError` for any model failure other than an unparsable answer, and drops the original error with its cause chain, because provider errors hold the prompt. A token count the provider did not report is `null`, never 0. A run longer than 60 steps keeps its failed steps first and counts the failed steps it leaves out.
- **2026-12-24**: Applications are organized by layer (`app`, `components`, `controllers`, `services`, `schemas`, `lib`, `utils`), not by feature, so the dashboard reads like a conventional Next.js app. Packages stay organized by feature. Dependencies go `app`, `controllers`, `services`, then `lib`, `schemas` and `utils`. This replaces "organize by feature, then by role" for applications only.
- **2026-12-24**: The GitHub App is created with the manifest flow at `/github`. Its credentials are written by the user's Vercel token to Hone's own project (`VERCEL_PROJECT_ID`) as sensitive variables and never stored in the database. The app is private, asks for contents and pull requests (write) and listens to `pull_request`. `/api/github` only verifies signatures until a later issue handles events.
- **2026-12-24**: The nightly start is a Vercel Schedule with a `path` target (`/api/nightly`, `GET`, `0 3 * * *`) in `applications/dashboard/vercel.json`, not a private `function` target. Vercel prefers `function` for new schedules, but a Next.js route has no `.func` path we could verify, and the route has to be checked by a secret anyway. Vercel sends `Authorization: Bearer $CRON_SECRET` to path targets, the route compares it in constant time, answers 503 without the secret and 401 with a wrong one. Schedules are in beta, so the target may change before general availability. Cron Jobs were not needed.
- **2026-12-24**: `/api/nightly` only starts a Workflow SDK run and returns. The run id is deduplicated with `start({ hook })` using the schedule execution id (`ce-id`) as token, kept 7 days, so a duplicate delivery never starts a second run. The work is a workflow in `src/workflows`: one step lists candidates, then one step per (run, scorer) judges and stores, five at a time. Steps pass only ids and return only counts and outcomes, because the Workflow SDK stores step inputs and outputs in its event log.
- **2026-12-24**: The nightly window is the runs started in the last 3 days before the scheduled time that have no score for this scorer name and version. A missed or failed night is caught up the next night, and editing a scorer re-judges at most the sampled runs of the last 3 days. At most 200 judgments run per night, taken round robin across scorers, newest first. When more are eligible, `nightly.cap_reached` is logged with both counts.
- **2026-12-24**: Sampling is deterministic: the first 48 bits of SHA-256 over scorer name and run id, as a number from 0 to 1, must be below the scorer's `sampleRate`. It does not depend on the scorer version, so a rerun and a new scorer version pick the same runs. A scorer version is the first 16 hex characters of SHA-256 over the scorer's name, description, stage, threshold, labels and rubric. The sample rate and the file name are not part of it.
- **2026-12-24**: A score is unique on (run, scorer name, scorer version) and is inserted with `on conflict do nothing`. A judgment is skipped when a score exists right before the model call. A `JudgeAnswerError` or a `JudgeModelError` that is not retryable is logged (`nightly.judgment_failed`: scorer, run id, error name) and the night goes on. A retryable model failure is retried by the step (two retries), and a step that still fails counts as failed without stopping the night.
- **2026-12-24**: The judge model is `HONE_JUDGE_MODEL`, a gateway id. The default is `anthropic/claude-haiku-5.5`: in the public gateway list (`https://ai-gateway.vercel.sh/v1/models`) it costs 0.10 dollars per million input tokens and 0.50 per million output tokens, supports structured output and has a 1M token window. Cheaper models exist (`openai/gpt-oss-20b`, `google/gemini-2.5-flash-lite`), but a judge that reads a whole run should not be the weakest model.
- **2026-12-26**: Every dashboard page sends `noindex, nofollow`, so a public deployment is never listed by search engines.
