# @hone/sdk

What a user adds to their own agent. One line in `instrumentation.ts` sends every AI SDK call to their own Hone deployment.

Not on npm yet. Until the first release, use it from this repository as a workspace package.

## Setup

Set `HONE_URL` (the address of your Hone deployment) and `HONE_TOKEN` (at least 32 characters) in your agent's environment, then create `instrumentation.ts` at the root of the Next.js project:

```ts
export { registerHone as register } from "@hone/sdk";
```

If you already have an `instrumentation.ts`, call it inside your own `register`:

```ts
import { registerHone } from "@hone/sdk";

export function register(): void {
  registerHone();
}
```

Hone keeps its own tracer. It does not replace your OpenTelemetry setup, and it still works when your code already registers one. Calling `registerHone()` twice registers once. It needs AI SDK 7 (`ai@^7.1`).

When `HONE_URL` or `HONE_TOKEN` is missing or invalid, Hone prints one warning with the variable names (never their values) and records nothing. In the Edge runtime it does nothing.

## Name the agent

The agent name comes from `telemetry.functionId`. Without it every run is called `agent`.

```ts
const result = await generateText({
  model,
  prompt,
  telemetry: { functionId: "dentist-agent" },
});
```

## Link the turns of a conversation

Pass the conversation id as runtime context and include it in telemetry. Hone stores it with each run.

```ts
const result = await generateText({
  model,
  prompt,
  runtimeContext: { conversationId: "conv_42" },
  telemetry: {
    functionId: "dentist-agent",
    includeRuntimeContext: { conversationId: true },
  },
});
```

## What is sent

One batch per run: every `generateText`, `streamText` or agent call is a run, identified by its root span. An agent called inside a tool belongs to the outer run. Several runs in the same request give several batches.

Each model call repeats the whole history, so the SDK removes `gen_ai.input.messages` and `gen_ai.system_instructions` from model spans and sends the tool definitions once. The root span keeps the messages and the instructions.

Batches are sent with `fetch` to `$HONE_URL/api/ingest` with the token as a bearer header, a 3 second timeout, and handed to Vercel's `waitUntil` when there is one, so they finish after the response.

## What is redacted

Before anything leaves the process:

- Secrets: bearer and basic authorization values, GitHub, AWS, Slack, Stripe, Google, OpenAI style (`sk-`) and AI Gateway keys, PEM private keys, JWTs and URLs that carry a password become `[secret]`.
- Personal data: email addresses become `[email]`. Payment cards (13 to 19 digits that pass the Luhn check, grouped by spaces or hyphens or exactly 15 or 16 digits) become `[card]`. Phone numbers become `[phone]` only when they start with `+` or have a parenthesised area code, or look like `555-123-4567`.
- Attributes that hold JSON are parsed, their strings redacted, and values under names such as `authorization`, `cookie`, `password`, `token`, `apiKey`, `client_secret` or `access_token`, in any spelling, replaced by `[secret]`. The JSON stays valid. Numbers are never changed, so a card stored as a JSON number is not redacted.
- Event attributes and status messages are redacted too, and `exception.stacktrace` is dropped.

Dates, IP addresses, UUIDs, span ids and epoch milliseconds are left alone. Redaction is pattern based, so it is a floor and not a guarantee: a name, an address, a national id or a key without a known prefix is not found. The dashboard redacts again on ingest.

## Limits

- It never throws into the agent and never waits for Hone's answer. Preparing a batch takes a few milliseconds of the agent's own time when a run ends. If Hone is down, slow or answers an error, the batch is dropped.
- A run over 16 MB, or over 4 MB after compaction, is dropped.
- At most 100 runs are open at once. The oldest is dropped.
- Spans whose run never ends are never sent.
- A 16 digit number that is not a card has a one in ten chance of passing the Luhn check and being replaced by `[card]`.
- JSON numbers too large for a double lose precision when an attribute is parsed and written again.

## Wire format

The Zod schema of the batch is exported from `@hone/sdk/wire/schema`. The dashboard's ingest endpoint imports it, so the sender and the receiver never drift. `@hone/sdk/trace/read` turns a batch into a recorded run and its steps. The SDK depends only on OpenTelemetry, the AI SDK telemetry integration and Zod, never on the database.
