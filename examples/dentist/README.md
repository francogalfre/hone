# Dentist example

A small appointment agent for a dental clinic, built with the AI SDK and instrumented with `@hone/sdk`. It books, reschedules and cancels appointments in an in-memory calendar. It carries one known bug on purpose: asked to reschedule, it books the new time and keeps the old appointment, so the patient ends up with two.

It is the demo: Hone should find the bug in the traces, turn it into test cases, propose a text fix, prove it on held out cases and open the pull request.

## The bug lives in text

Hone changes prompts, skills and tool descriptions, never code. So the bug is written in text, not in the tool's logic:

- `rescheduleAppointment` (`src/tools/reschedule.ts`) books the new time and answers with the new appointment and the note `The original appointment is unchanged.` It does not cancel anything.
- Its description (`src/tools/text.ts`) says only that it books the new time.
- The agent instructions (`src/agent/instructions.ts`) say to call `rescheduleAppointment` with the new time. They never say that the old appointment has to be cancelled with `cancelAppointment`.

A model that follows this text books the new time, reads the note, and stops. A fix is a text change: the instructions or the description must say that a reschedule is a booking followed by a cancellation of the old appointment.

The tests (`tests/agent/answer.test.ts`) show the bug with a scripted model that does what the text tells it to do: it calls `rescheduleAppointment`, then answers. The patient is left with two appointments. The scripted model stands in for a real one, so the test proves the text leads there, not how often a real model follows it.

## Layout

- `src/calendar/`: the in-memory calendar. Functions take a calendar as an argument.
- `src/tools/`: the four AI SDK tools, with Zod inputs, created from a calendar.
- `src/agent/`: the instructions and `answerPatient`, which runs the agent with `functionId: "dentist"` and the conversation id in the runtime context, included in telemetry.
- `src/conversations/`: twelve written conversations, five of them about rescheduling.
- `src/run.ts`: the script that plays every conversation turn by turn.

## Run it against a local Hone

Start Hone (`bun run dev` at the repository root), then set these variables in your shell:

| variable             | what it is                                                    |
| -------------------- | ------------------------------------------------------------- |
| `HONE_URL`           | the address of your Hone, for example `http://localhost:3000` |
| `HONE_TOKEN`         | the ingest token of that Hone, at least 32 characters         |
| `AI_GATEWAY_API_KEY` | your AI Gateway key, used by the model calls                  |
| `DENTIST_MODEL`      | a gateway model id, for example `anthropic/claude-sonnet-5-5` |

Then, from `examples/dentist`:

```sh
bun run start
```

The script fails with a message naming `DENTIST_MODEL` when it is missing. If `HONE_URL` or `HONE_TOKEN` is missing or invalid, the SDK prints one warning and records nothing, and the transcript still prints.

## What to expect

Each conversation prints its patient and dentist lines, prefixed with the conversation id. Each conversation starts with a fresh calendar that holds one seeded appointment for its patient.

In Hone, every conversation is one group of runs under the agent name `dentist`, and the runs of one conversation share the conversation id. In the reschedule conversations, look for a second appointment created by the new booking, with the old one still on the calendar.

The script waits 3.5 seconds after the last conversation. The SDK sends each batch in the background and gives it 3 seconds, and outside Vercel it does not wait for the sends, so the pause lets the last batches leave before the process exits.

## Tests

```sh
bun run test
```

The tests use no network and no model: the calendar, the schemas, the model environment variable, the conversation list and the reschedule bug with a scripted model.

## Not verified

No real model call and no run against a live Hone have been made for this example. The transcript quality and how often a real model reproduces the bug are unknown until the script is run with a gateway key.
