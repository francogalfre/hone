import { describe, expect, test } from "bun:test";

import { MAXIMUM_BATCH_SIZE_IN_BYTES } from "@hone/sdk/wire/limits";
import { mapSpans } from "@hone/sdk/wire/map";
import type { SpanBatch } from "@hone/sdk/wire/schema";

import { handleIngest } from "@/controllers/ingest";
import { buildRequest, createFakeIngest, HEALTHY, LEAKED_TEXT } from "@/../tests/support/ingest";
import {
  addRootAttribute,
  COMPLETED_RUN_ID,
  INGEST_TOKEN,
  loadCompletedBatch,
  replaceRootSpanId,
  replaceTraceId,
} from "@/../tests/support/fixture";

const TRACE_PATHNAME = `traces/${COMPLETED_RUN_ID}.json`;
const SECRET_TEXT = "sk-abcdefghijklmnopqrstuvwxyz123456";
const CHUNK_SIZE_IN_BYTES = 1_000_000;

async function ingest(body: SpanBatch, headers: HeadersInit = {}, fake = createFakeIngest()) {
  const response = await handleIngest(
    buildRequest(JSON.stringify(body), headers),
    fake.collaborators,
  );

  return { response, fake };
}

describe("handleIngest", () => {
  test("accepts the completed fixture and stores the trace before the row", async () => {
    const { response, fake } = await ingest(await loadCompletedBatch());

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ runId: COMPLETED_RUN_ID });
    expect([...fake.traces.keys()]).toEqual([TRACE_PATHNAME]);
    expect(fake.runs.map((saved) => saved.tracePathname)).toEqual([TRACE_PATHNAME]);
  });

  test.each([
    ["no authorization header", {}],
    ["a wrong token", { authorization: `Bearer ${"x".repeat(40)}` }],
    ["a token with the wrong scheme", { authorization: `Basic ${INGEST_TOKEN}` }],
    ["an empty bearer token", { authorization: "Bearer " }],
  ])("rejects %s with 401 and stores nothing", async (_name, headers) => {
    const fake = createFakeIngest();
    const request = new Request("http://localhost/api/ingest", {
      method: "POST",
      headers,
      body: JSON.stringify(await loadCompletedBatch()),
    });

    const response = await handleIngest(request, fake.collaborators);

    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toBe("Bearer");
    expect(fake.traces.size).toBe(0);
    expect(fake.runs).toHaveLength(0);
  });

  test("rejects a declared size over the cap with 413 before reading", async () => {
    const fake = createFakeIngest();
    const declaredSize = String(MAXIMUM_BATCH_SIZE_IN_BYTES + 1);
    const request = buildRequest("{}", { "content-length": declaredSize });

    const response = await handleIngest(request, fake.collaborators);

    expect(response.status).toBe(413);
    expect(fake.traces.size).toBe(0);
  });

  test("stops reading a chunked body that grows past the cap", async () => {
    const fake = createFakeIngest();
    const chunk = new Uint8Array(CHUNK_SIZE_IN_BYTES).fill(32);
    let pullCount = 0;
    const endlessBody = new ReadableStream<Uint8Array>({
      pull(controller) {
        pullCount += 1;
        controller.enqueue(chunk);
      },
    });
    const requestInit = {
      method: "POST",
      headers: { authorization: `Bearer ${INGEST_TOKEN}` },
      body: endlessBody,
      duplex: "half",
    };
    const request = new Request("http://localhost/api/ingest", requestInit);

    const response = await handleIngest(request, fake.collaborators);

    expect(response.status).toBe(413);
    expect(pullCount).toBeLessThanOrEqual(MAXIMUM_BATCH_SIZE_IN_BYTES / CHUNK_SIZE_IN_BYTES + 3);
    expect(fake.traces.size).toBe(0);
  });

  test("answers 400 for a body that is not json without echoing it", async () => {
    const fake = createFakeIngest();

    const response = await handleIngest(
      buildRequest(`{"text": "${LEAKED_TEXT}`),
      fake.collaborators,
    );

    expect(response.status).toBe(400);
    expect(await response.text()).not.toContain(LEAKED_TEXT);
  });

  test("answers 400 naming the path and problem of a schema failure, never the text", async () => {
    const body = { resourceSpans: [{ scopeSpans: [{ spans: [{ traceId: LEAKED_TEXT }] }] }] };

    const response = await handleIngest(
      buildRequest(JSON.stringify(body)),
      createFakeIngest().collaborators,
    );
    const text = await response.text();

    expect(response.status).toBe(400);
    expect(text).toContain("resourceSpans.0.scopeSpans.0.spans.0.spanId");
    expect(text).not.toContain(LEAKED_TEXT);
  });

  test("answers 422 for a batch without a run", async () => {
    const { response, fake } = await ingest({ resourceSpans: [{ scopeSpans: [{ spans: [] }] }] });

    expect(response.status).toBe(422);
    expect(fake.traces.size).toBe(0);
  });

  test.each([
    "../../secrets/x",
    "90807cb235e8c774af0bc4db32db99e/",
    "90807CB235E8C774AF0BC4DB32DB99EB",
    "z".repeat(32),
    "9".repeat(5000),
  ])("rejects the hostile trace id %p with 400", async (traceId) => {
    const { response, fake } = await ingest(replaceTraceId(await loadCompletedBatch(), traceId));

    expect(response.status).toBe(400);
    expect(fake.traces.size).toBe(0);
    expect(fake.runs).toHaveLength(0);
  });

  test.each(["..", "a/b", "ABCDEF0123456789", "../../../../etc/passwd"])(
    "rejects the hostile span id %p with 400",
    async (spanId) => {
      const { response, fake } = await ingest(
        replaceRootSpanId(await loadCompletedBatch(), spanId),
      );

      expect(response.status).toBe(400);
      expect(fake.traces.size).toBe(0);
    },
  );

  test("redacts secrets before the trace is saved", async () => {
    const note = { key: "note", value: { stringValue: `token ${SECRET_TEXT} here` } };
    const batch = addRootAttribute(await loadCompletedBatch(), note);

    const { response, fake } = await ingest(batch);

    expect(response.status).toBe(202);
    expect(JSON.stringify([...fake.traces.values()])).not.toContain(SECRET_TEXT);
    expect(JSON.stringify(fake.runs)).not.toContain(SECRET_TEXT);
  });

  test("removes null bytes, which postgres cannot store", async () => {
    const batch = addRootAttribute(await loadCompletedBatch(), {
      key: "gen_ai.input.messages",
      value: { stringValue: "a\u0000b" },
    });

    const { response, fake } = await ingest(batch);

    expect(response.status).toBe(202);
    expect(JSON.stringify([...fake.traces.values()])).not.toContain("\\u0000");
  });

  test.each([
    ["the far future", "95000000000000000000"],
    ["the distant past", "1000000"],
  ])("rejects a run from %s with 400", async (_name, nanoseconds) => {
    const batch = mapSpans(await loadCompletedBatch(), (span) => ({
      ...span,
      startTimeUnixNano: nanoseconds,
    }));

    const { response, fake } = await ingest(batch);

    expect(response.status).toBe(400);
    expect(fake.traces.size).toBe(0);
  });

  test("answers 202 for a resend and keeps the stored trace of the first send", async () => {
    const fake = createFakeIngest();
    const changed = { key: "note", value: { stringValue: "SECOND-VERSION" } };

    await ingest(await loadCompletedBatch(), {}, fake);
    const resend = await ingest(addRootAttribute(await loadCompletedBatch(), changed), {}, fake);

    expect(resend.response.status).toBe(202);
    expect(fake.runs).toHaveLength(1);
    expect(fake.traces.size).toBe(1);
    expect(JSON.stringify([...fake.traces.values()])).not.toContain("SECOND-VERSION");
  });

  test("answers 503 and leaves no row when the trace storage fails", async () => {
    const fake = createFakeIngest({ ...HEALTHY, isTraceStorageDown: true });

    const { response } = await ingest(await loadCompletedBatch(), {}, fake);
    const text = await response.text();

    expect(response.status).toBe(503);
    expect(fake.runs).toHaveLength(0);
    expect(fake.events).toEqual([
      { name: "ingest.trace_save_failed", errorName: "FakeStorageError" },
    ]);
    expect(text).not.toContain(LEAKED_TEXT);
    expect(JSON.stringify(fake.events)).not.toContain(INGEST_TOKEN);
  });

  test("answers 503 and logs by name only when the database fails", async () => {
    const fake = createFakeIngest({ ...HEALTHY, isDatabaseDown: true });

    const { response } = await ingest(await loadCompletedBatch(), {}, fake);

    expect(response.status).toBe(503);
    expect(fake.events).toEqual([
      { name: "ingest.run_save_failed", errorName: "FakeStorageError" },
    ]);
    expect(JSON.stringify(fake.events)).not.toContain(LEAKED_TEXT);
  });
});
