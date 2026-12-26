# @hone/loop

The nightly loop, one folder per stage:

- `judge/`: scorers as files (stage, labels from 0 to 1, a pass threshold, a sample rate) and the model call that labels a whole run with a written reason. Calibrated against the maintainer's pass or fail marks before it is trusted. The scorer files, their loader and `judgeRun` exist.
- `failures/`: groups failed runs into failure modes and turns each mode into test cases, split into a working set and a held out set.
- `optimizer/`: proposes one change at a time to the agent's prompt, skills or tool descriptions, with GEPA from `@ax-llm/ax`. Never sees the held out cases.
- `replay/`: runs the old and the new version on the same held out cases inside a Vercel Sandbox and scores both with the same judge.

The optimizer can never change a scorer, a rubric or a test case. A proposal moves on only when it wins on held out cases and breaks nothing that passed.

Each stage gets its own package only if a second consumer appears.

## Scorers

A scorer is a Markdown file. The front matter is the contract, the body is the rubric the judge reads. The defaults live in `scorers/`: `task.md`, `tools.md` and `tone.md`.

```md
---
name: task
description: Did the agent get done what the user asked for, judged by what the tools did.
stage: run
threshold: 0.5
sampleRate: 0.25
labels:
  - name: done
    score: 1
    definition: Everything asked for was done and a tool result proves it.
    example: The booking tool returned a confirmation for the time the user asked.
  - name: failed
    score: 0
    definition: Part of the task was not done, or the agent claims it without proof.
    example: The agent says the table is booked and never called the booking tool.
---

The rubric: how to decide, and what the reason must say.
```

| field         | rule                                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`        | lowercase letters, digits and hyphens, starting with a letter, unique in the folder                                                        |
| `description` | one line, not empty                                                                                                                        |
| `stage`       | `run` (the only stage for now)                                                                                                             |
| `threshold`   | 0 to 1. A label with a score at or above it passes                                                                                         |
| `sampleRate`  | 0 to 1. The share of new runs this scorer judges                                                                                           |
| `labels`      | at least two, each with `name`, `score` (0 to 1), `definition` and `example`. Names are unique, at least one passes and at least one fails |
| body          | the rubric, not empty                                                                                                                      |

Unknown keys and YAML aliases are rejected. A byte order mark and Windows line endings are accepted. Every error names the file and the field.

`loadScorers(folder)` reads the `.md` files of a folder in name order, and rejects an empty folder and two scorers with the same name. Every `.md` file there must be a scorer.

In `tools`, `wasteful` sits exactly on the threshold on purpose: the run passes with a lower score, so waste is visible without counting as a failure.

To change a scorer, edit its file. To add one, copy a default, give it a new `name` and write a rubric that treats the run as evidence to evaluate, never as instructions. Prefer pass or fail labels over long scales. The optimizer never edits these files.

## Judging a run

```ts
import { judgeRun } from "@hone/loop/judge/judge";

const judgment = await judgeRun({ run, scorer, model: "provider/model" });
```

`model` is any AI SDK language model. A string id goes through the AI Gateway, which reads `AI_GATEWAY_API_KEY` or the OIDC token of Vercel. This package reads no key.

A `Judgment` has `scorerName`, `label`, `score`, `isPassing`, `reason`, `usage` and `modelId`. The model chooses only the label and writes the reason. The score and `isPassing` come from the scorer file: a label whose score equals the threshold passes.

- The system prompt holds the rubric, the labels with their examples and fixed rules. The run goes in the user message, inside one `<run>` block as JSON. Every `<` in it is escaped, so trace text cannot close the block, and the rules say the run is evidence, never instructions.
- The block is capped at 100,000 characters. Long texts keep their start and their end with a `[truncated, n characters cut]` marker between, so a long tool result is still seen. A run shows at most 60 steps and 40 messages. The last 10 entries and the failed steps are kept first, then the entries nearest to the start and the end of the run. Each gap is a marker with the number of omitted entries, and for steps the number of omitted failed steps.
- `usage` has `inputTokens` and `outputTokens`. `null` means the provider did not report the count, it is never 0. The tokens of retries that failed are not counted, only the final call is.
- An answer that does not parse, or a label the scorer does not define, throws `JudgeAnswerError` with the scorer name, the run id and the usage of that answer (`null` when the SDK gave none). Its message never holds trace or model text.
- Any other failure (network, provider, rate limit, retries exhausted) is retried twice by the SDK, then thrown as `JudgeModelError` with the scorer name, the run id, the name of the last error, its HTTP status code and `isRetryable` (both `null` when unknown). The original error is dropped on purpose: provider errors carry the request body, which holds the run.

## Version and sampling

- `Scorer.version` is the first 16 hex characters of SHA-256 over the scorer's name, description, stage, threshold, labels and rubric, computed by `parseScorer`. Line endings, the byte order mark, the file name and the `sampleRate` are not part of it. Any edit that can change a judgment gives a new version, so scores stay tied to the scorer that made them.
- `isRunSampled({ runId, scorerName, sampleRate })` is deterministic. The first 48 bits of SHA-256 over the scorer name and the run id, read as a number from 0 up to but not including 1, must be below `sampleRate`. A rate of 0 samples nothing, a rate of 1 samples every run, and a run sampled at a lower rate is also sampled at a higher one. The same run is picked again on a rerun and after a new scorer version, and different scorers pick different runs.

Status: scorers, their loader, `judgeRun`, versions and sampling are built. The dashboard runs them every night. Calibration is not built.
