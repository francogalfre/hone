# @hone/loop

The nightly loop, one folder per stage:

- `judge/`: scorers as files (stage, labels from 0 to 1, a pass threshold, a sample rate) and the model call that labels a whole run with a written reason. Calibrated against the maintainer's pass or fail marks before it is trusted.
- `failures/`: groups failed runs into failure modes and turns each mode into test cases, split into a working set and a held out set.
- `optimizer/`: proposes one change at a time to the agent's prompt, skills or tool descriptions, with GEPA from `@ax-llm/ax`. Never sees the held out cases.
- `replay/`: runs the old and the new version on the same held out cases inside a Vercel Sandbox and scores both with the same judge.

The optimizer can never change a scorer, a rubric or a test case. A proposal moves on only when it wins on held out cases and breaks nothing that passed.

Each stage gets its own package only if a second consumer appears.

Status: not built yet.
