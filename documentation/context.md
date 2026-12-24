# Context

What Hone is, who it is for, and the words we use. Read it before any product decision.

## One line

Your agent gets sharper every night. Add one line to your agent and connect your Vercel account: Hone reads its traces overnight, finds where it fails, tests a fix on real cases and opens a pull request with the proof. Open source, on your own Vercel.

## Pitch

- **For anyone with an AI SDK agent**, whatever it does: support, bookings, sales, research. No eval knowledge, no dataset, no dashboard to learn.
- **The user does two things**: adds one line and connects Vercel. Then they read a pull request and decide.
- **Why believe it**: every pull request shows the failure, the runs it hit, and the score before and after on cases the change never saw.
- **What we never claim**: that the agent improves without review, that every night brings a change, or a speed or quality number we did not measure.

## The problem

Teams ship agents built with the AI SDK and then fix them by hand: someone reads conversations, spots a bad answer, edits the prompt and hopes nothing else broke. Observability tools show the traces. Eval tools score them. Nobody closes the loop on a small team's own infrastructure.

## What Hone is

- A loop: capture traces, judge a sample, group failures into modes, turn them into test cases, propose one change, replay old and new on held out cases, open a pull request with the evidence, watch production.
- Self hosted. The user deploys Hone to their own Vercel account with one button. Traces never leave their account.
- For AI SDK and eve agents first. Python agents come later through OpenTelemetry.
- Honest: a change is proposed only when it won on cases it never saw.

## What Hone is not

- Not an observability dashboard. Langfuse and others already do that well.
- Not a hosted service. There is no Hone cloud.
- Not a model trainer. Training a model on your repository is Dojo, a later project.
- Not autonomous merging. A person merges every pull request.

## Glossary

| word | meaning |
| --- | --- |
| run | One conversation or task of the user's agent, with every step |
| step | One model call or tool call inside a run |
| scorer | A file that defines how a judge labels a run: stage, labels with scores, threshold, sample rate |
| judge | The model call that applies a scorer to a run and returns a label and a reason |
| failure mode | A group of failed runs with the same cause |
| case | A test case built from a real run, in the working set or the held out set |
| proposal | One change to prompts, skills or tool descriptions, with its replay result |
| replay | Running old and new agent versions on the same held out cases in a Vercel Sandbox |

## Open questions

- Whether eve exposes the same telemetry hooks as the AI SDK.
- How many runs a small agent needs before failure modes are stable.
- Whether replaying needs the user's tools to be safe to call, or recorded tool answers are enough.
