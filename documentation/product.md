# Product

The requirements for the MVP. Read it before deciding what to build.

## User

A developer or a team of up to five who run one agent built with the AI SDK in production, deployed on Vercel. They read conversations by hand today, or not at all.

## The MVP in one sentence

Deploy Hone, connect your Vercel account, add one line to your agent, and within a few nights get a pull request that fixes a real failure, with before and after numbers on cases the change never saw.

## Requirements

1. **Deploy**: a Deploy to Vercel button that creates the project, a Neon database and a private Blob store. Setup takes under 10 minutes.
2. **Connect**: the user picks their agent's project on Hone's connect screen, which writes `HONE_URL` and `HONE_TOKEN` there, and adds one line to `instrumentation.ts`: `export { registerHone as register } from "@hone/sdk";`. No other code change.
3. **See**: a list of runs and a viewer that shows every message and tool call of a run.
4. **Judge**: three default scorers (task done, tool use, tone), editable as files. 25 percent of runs judged each night.
5. **Calibrate**: a screen where the user marks runs as pass or fail with a short critique. A scorer is trusted only when it agrees with those marks.
6. **Group**: failed runs grouped into failure modes, each with a name, a count and example runs.
7. **Cases**: a pull request that adds test cases built from real runs, split into working and held out sets.
8. **Propose**: one change at a time, tested in a Vercel Sandbox, opened as a pull request only when it wins on held out cases and breaks nothing.
9. **Watch**: after a merge, the scorer that the change targeted is followed for a week.

## Out of scope for the MVP

- Python agents, other frameworks, other hosts.
- Changes to code, models or tool implementations. Only prompts, skills and tool descriptions.
- Teams, roles, billing, hosted version.
- Dojo.

## Metrics

- Time from Deploy to the first trace on screen.
- Judge agreement with the user's marks, per scorer.
- Held out score before and after each proposal.
- Share of proposals that the user merges.
- Cost per night in model tokens, shown in the dashboard. Warp reports about 3 percent of token costs for judging; Hone should stay in that range.
