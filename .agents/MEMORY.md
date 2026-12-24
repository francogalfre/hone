# Memory

Shared memory for every agent working on this repository. Read it at the start of a task, add to it before you finish.

How to write here:

- One dated line per fact, newest at the bottom of its section: `- 2026-12-24: ...`.
- Only what the next agent needs and cannot find in `documentation/`.
- No secrets, tokens, keys, trace contents or personal data.
- When a line becomes a rule, move it to `documentation/` and delete it here.
- Keep this file under 300 lines. Merge or delete stale lines instead of appending forever.

## State

- 2026-12-24: Scaffold only. The dashboard has a home page and `/api/health`. The packages are `sdk`, `database`, `loop` and `configuration`; all but `configuration` hold only a README.

## Learned

- 2026-12-24: `bunfig.toml` refuses packages published less than seven days ago. If an install fails on a fresh version, pin the previous one.
- 2026-12-24: Skills were installed with `npx skills add <source> -s <skill> -a codex --copy`. The skills.sh audit was skipped because GitHub rate limited the anonymous check; the files were read by hand before committing.

- 2026-12-24: Brand files are generated: run `bun run branding` after changing `tools/branding/build.mjs`. The wordmark is Schibsted Grotesk converted to paths. The maintainer rejected a redrawn vector logo and a black tile: use `branding/source/stone.png` as is, on its transparent background.

## Open

- 2026-12-24: Nobody has checked whether AI SDK 7 telemetry carries every tool call argument and result Hone needs, or whether eve exposes the same hooks.
