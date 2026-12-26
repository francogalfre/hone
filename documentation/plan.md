# Plan

The order of the work. Each step has a goal and a done criterion that can be checked. Tick a step only when its criterion holds, proved by the code or by a dated line in the documentation.

## Step 0: scaffold

Milestone: Phase 0 · Foundation.

Goal: a repository any agent or person can work in without asking how.

Done when:

- [x] Documentation, agent harness, rules and skills are in place.
- [x] Bun workspaces, Turborepo, TypeScript, Oxlint with anti-slop, Oxfmt, Lefthook and CI are configured.
- [x] `applications/dashboard` builds and answers a health check.
- [ ] CI passes on `main`.

## Step 1: traces arrive and show

Milestone: Phase 1 · Traces.

Goal: add one line to an AI SDK agent, connect Vercel and see its runs in your own Hone.

Done when:

- [x] `@hone/sdk` has the span batch schema and `@hone/database` the run and step tables.
- [x] `@hone/sdk` sends AI SDK spans to `/api/ingest` with a token.
- [ ] Runs are stored in Postgres and full traces in private Blob.
- [ ] The dashboard lists runs and shows one run step by step.
- [ ] The dentist example sends real runs.

## Step 2: judge and calibrate

Milestone: Phase 2 · Judge.

Goal: every night a sample of runs gets a label, and the user can trust it.

Done when:

- [ ] Scorers are files with labels, scores, a threshold and a sample rate.
- [ ] A nightly workflow judges 25 percent of new runs.
- [ ] The calibration screen records pass or fail with a critique, and shows each scorer's agreement.

## Step 3: failure modes and cases

Milestone: Phase 3 · Failures.

Goal: failures become named modes and real test cases.

Done when:

- [ ] Failed runs are grouped into modes with a name and a count.
- [ ] Each mode becomes cases, split into working and held out sets.
- [ ] The GitHub App opens a pull request that adds the cases.

## Step 4: propose, replay, open the pull request

Milestone: Phase 4 · Improve.

Goal: the demo: Hone finds the dentist bug, proves a fix and opens the pull request.

Done when:

- [ ] The optimizer proposes one change with GEPA.
- [ ] The replay runs old and new on held out cases in a Vercel Sandbox.
- [ ] A winning proposal opens a pull request with the evidence.
- [ ] After a merge, the targeted scorer is watched for a week.

## Step 5: launch

Milestone: Phase 5 · Launch.

Goal: a stranger goes from the README to their first pull request in one evening.

Done when:

- [ ] Deploy to Vercel creates the project, Neon and Blob in one flow.
- [ ] `@hone/sdk` is published to npm.
- [ ] The README has the before and after table and a demo video of the dentist fix.
