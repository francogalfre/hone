# Research

What others built and what papers found, read between 2026-12-23 and 2026-12-24. Facts here move fast: check the source before relying on one.

## Closest products

- **Warp Factories** ([article](https://www.warp.dev/blog/engineering-self-improving-software-factories), [scoring guide](https://www.warp.dev/blog/using-llm-as-a-judge-scoring-to-measure-your-software-factory)): scorers as files with labels from 0 to 1, a threshold and 25 percent sampling; a judge that reads the whole session; an agent every few hours that opens pull requests to skills with evidence. Judging costs about 3 percent of their tokens. They added code owners because improvement pull requests piled up. Closed and Warp only. Their scorers are MIT in [warpdotdev/common-skills](https://github.com/warpdotdev/common-skills).
- **NousResearch/hermes-agent-self-evolution**: evolves skills, tools and prompts and tests against held out tasks, for Hermes Agent only.
- **Braintrust Loop** proposes prompt changes. **Opik Agent Optimizer** is open source and includes GEPA. **Plurai** sells a self improving layer.

Hone's difference: any AI SDK agent, in production, on the user's own Vercel, and a replay on held out cases before every pull request.

## People and papers

- Hamel Husain, [critique shadowing](https://hamel.dev/blog/posts/llm-judge/index.html): one domain expert labels pass or fail with a written critique, the judge is calibrated against those labels. No 1 to 5 scales.
- Shreya Shankar et al., [Who Validates the Validators?](https://arxiv.org/abs/2404.12272): criteria drift. People find their criteria by grading real outputs, so rubrics must be editable.
- Lakshya Agrawal, Omar Khattab et al., [GEPA](https://arxiv.org/abs/2507.19457): reflective prompt evolution from traces.
- Self improving harness papers read for the plan: AutoSaddler, VERSE, HarnessEvolve, RACE, Improving the Improver (arXiv 2612.14010). The common warning: judge errors steer the optimizer wrong, so calibration comes before optimization.

## How Warp's loop works

Read on 2026-12-24 in the two articles above and their [self improvement docs](https://docs.warp.dev/factories/measure-and-improve/self-improvement/).

- A check runs every few hours. The improver starts after 25 unreviewed failures, or when the oldest is 7 days old.
- A scorer file has `name`, `description` and `labels` (`value`, `description`, `score`), then a rubric and what the reason must say. The threshold and sample rate live outside the file.
- Their improver kept adding paragraphs to the prompts. The fix was to make it rewrite the whole text and drop stale guidance.
- None of their pages describes testing a change on cases before the pull request. The evidence is the failing runs. This is where Hone differs.

## Rules for the loop

| rule | why |
| --- | --- |
| No pull request without a win on held out cases | Visible checks get gamed, and Warp skips this step |
| A proposal rewrites the text, it never appends to it | Warp's prompts bloated |
| Judges answer pass or fail with a critique, checked against the user's marks, with true positive and true negative rates apart | Hamel Husain |
| Show how many runs are behind a number, and say when they are too few | Hamel Husain asks for about 100 marks per failure mode, under 60 is noise |
| Reflect on whole trajectories, not on scores alone | GEPA |
| Every pull request links its runs and its scorer is watched after the merge | Warp |

## What AI SDK 7 telemetry records

Checked on 2026-12-24 by running `ai` 7.1.10 and `@ai-sdk/otel` 1.0.201 with a mock model. The recorded batches are in `packages/sdk/tests/fixtures/`.

| field | span and attribute | by default |
| --- | --- | --- |
| user messages | `invoke_agent` and `chat`: `gen_ai.input.messages`, a JSON string. Each `chat` repeats the whole history | yes |
| system prompt | `invoke_agent` and `chat`: `gen_ai.system_instructions`, a JSON string | yes |
| tool definitions | `chat`: `gen_ai.tool.definitions`, a JSON string | yes |
| tool arguments | `execute_tool`: `gen_ai.tool.call.arguments`, a JSON string | yes |
| tool result | `execute_tool`: `gen_ai.tool.call.result`, a JSON string, absent when the tool throws | yes |
| tool or model error | status code 2 and an `exception` event | yes |
| model and provider | `gen_ai.request.model`, `gen_ai.provider.name` | yes |
| tokens | `gen_ai.usage.input_tokens` and `gen_ai.usage.output_tokens`, summed on the root | yes |
| finish reason | `gen_ai.response.finish_reasons` | yes |
| agent name | root: `gen_ai.agent.name` | only with `telemetry.functionId` |
| conversation id | `ai.settings.context.<key>` on the root and `step` spans | only with `runtimeContext` and `includeRuntimeContext` |
| steps of a run | `parentSpanId`: `invoke_agent`, then `step N`, then `chat` and `execute_tool` | yes |

- Every `generateText` or `streamText` call is one run. Several calls inside one request share the trace id, so a run is identified by its root span.
- Integrations live in `globalThis`, so a single registration at startup reaches every call.
- eve 1.18.0 registers its own copy of `@ai-sdk/otel` and has its own instrumentation files, read in its source and not run. It hides inputs and outputs in production unless its trace policy allows them.

## Blood for the hot path

Measured on 2026-12-24: the same redaction rules in TypeScript and in Blood 0.0.22 compiled to WebAssembly (8 KB, no imports), equal output on 300,000 random inputs. Median milliseconds, with the copies in and out of WebAssembly memory:

| size | TypeScript on Bun | Blood on Bun | TypeScript on Node | Blood on Node |
| --- | --- | --- | --- | --- |
| 11.6 KB | 0.107 | 0.149 | 0.221 | 0.110 |
| 1 MB | 11.7 | 14.3 | 19.1 | 11.3 |
| 20 MB | 181 | 293 | 417 | 233 |

On one big string it is 1.7 times faster on Node, which Vercel runs, and slower on Bun. Hone redacts every string of a parsed trace on its own, and there the gain is gone: 12.4 ms against 10.7 ms for 1 MB on Node, 9.3 ms against 11.1 ms on Bun, with Blood covering fewer rules.

Numbers are different. Finding the nearest neighbor of every vector (1536 dimensions, all pairs), equal answers, median milliseconds:

| vectors | TypeScript on Node | Blood with SIMD on Node | TypeScript on Bun | Blood with SIMD on Bun |
| --- | --- | --- | --- | --- |
| 200 | 44 | 12 | 25 | 12 |
| 1000 | 931 | 311 | 633 | 280 |
| 3000 | 8610 | 2920 | 5780 | 2660 |

So Blood fits the grouping of failures by similarity, not redaction or parsing. We did not find a benchmark against Rust in Blood's own results, so we never repeat that claim.

## Not verified

- Customer numbers for Plurai and Elu.
- Whether the `@hone` npm scope can be registered.
- `waitUntil` and the one line setup on a real Vercel deployment. They were run with `next start` and a fake request context.
