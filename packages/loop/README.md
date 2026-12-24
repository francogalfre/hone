# @hone/loop

The nightly loop, one folder per stage:

- `judge/`: scorers as files (stage, labels from 0 to 1, a pass threshold, a sample rate) and the model call that labels a whole run with a written reason. Calibrated against the maintainer's pass or fail marks before it is trusted. The scorer files and their loader exist, the model call does not yet.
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

Status: only the scorer files and their loader are built.
