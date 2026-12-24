# @hone/sdk

What a user adds to their own agent. Two lines in `instrumentation.ts` send every AI SDK call to their own Hone deployment, the same way Langfuse plugs in.

```ts
import { registerHone } from "@hone/sdk";

registerHone();
```

It reads `HONE_URL` and `HONE_TOKEN`, batches spans and sends them over OTLP. It never blocks or breaks the agent: if Hone is down, spans are dropped and the agent keeps answering.

It also owns the wire format: the Zod schema of the span batch it sends. The dashboard's ingest endpoint imports that schema from here, so the sender and the receiver never drift. The SDK depends only on OpenTelemetry and Zod, never on the database.

Status: not built yet. The snippet above is the target API, not working code.
