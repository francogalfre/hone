import { describe, expect, test } from "bun:test";

import type { Tracer } from "@opentelemetry/api";

import { createSender } from "@hone/sdk/register/send";
import type { FetchFunction, SenderDependencies } from "@hone/sdk/register/schema";
import { VALID_TOKEN } from "@hone/sdk/tests/helpers/dependencies";
import type { FetchCall } from "@hone/sdk/tests/helpers/schema";
import { createRecordingTracer } from "@hone/sdk/tests/helpers/spans";
import { readRun } from "@hone/sdk/trace/read";
import { MAXIMUM_BATCH_SIZE_IN_BYTES } from "@hone/sdk/wire/limits";
import { spanBatchSchema } from "@hone/sdk/wire/schema";

function createDependencies(fetchFunction: FetchFunction) {
  const deliveries: Promise<boolean>[] = [];
  const dependencies: SenderDependencies = {
    honeEnvironment: { HONE_URL: "https://hone.example.com", HONE_TOKEN: VALID_TOKEN },
    fetch: fetchFunction,
    waitUntil: (promise) => void deliveries.push(promise),
  };

  return { dependencies, deliveries };
}

function createRecordingFetch(status: number) {
  const calls: FetchCall[] = [];
  const fetchFunction: FetchFunction = async (url, init) => {
    const headers = new Headers(init.headers);

    calls.push({ url, authorization: headers.get("authorization"), body: String(init.body) });

    return new Response(null, { status });
  };

  return { calls, fetchFunction };
}

function recordRun(tracer: Tracer, userMessage: string): void {
  const root = tracer.startSpan("invoke_agent model", {
    attributes: {
      "gen_ai.operation.name": "invoke_agent",
      "gen_ai.agent.name": "agent-under-test",
      "gen_ai.input.messages": JSON.stringify([
        { role: "user", parts: [{ type: "text", content: userMessage }] },
      ]),
    },
  });

  root.end();
}

describe("createSender", () => {
  test("posts a redacted and compacted batch with the bearer token", async () => {
    const { tracer, handedOver } = createRecordingTracer();
    const { calls, fetchFunction } = createRecordingFetch(204);
    const { dependencies, deliveries } = createDependencies(fetchFunction);

    recordRun(tracer, "write to ana@example.com");
    createSender(dependencies)(handedOver[0] ?? []);

    expect(await Promise.all(deliveries)).toEqual([true]);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://hone.example.com/api/ingest");
    expect(calls[0]?.authorization).toBe(`Bearer ${VALID_TOKEN}`);
    expect(calls[0]?.body).not.toContain("ana@example.com");

    const batch = spanBatchSchema.parse(JSON.parse(calls[0]?.body ?? ""));

    expect(readRun(batch)?.messages[0]?.text).toBe("write to [email]");
  });

  test("drops a batch larger than the maximum size without calling fetch", () => {
    const { tracer, handedOver } = createRecordingTracer();
    const { calls, fetchFunction } = createRecordingFetch(204);
    const { dependencies, deliveries } = createDependencies(fetchFunction);

    recordRun(tracer, "b".repeat(MAXIMUM_BATCH_SIZE_IN_BYTES + 1));
    createSender(dependencies)(handedOver[0] ?? []);

    expect(calls).toHaveLength(0);
    expect(deliveries).toHaveLength(0);
  });

  test("resolves false and does not throw when fetch rejects", async () => {
    const { tracer, handedOver } = createRecordingTracer();
    const { dependencies, deliveries } = createDependencies(async () => {
      throw new Error("connect ECONNREFUSED");
    });

    recordRun(tracer, "hello");

    expect(() => createSender(dependencies)(handedOver[0] ?? [])).not.toThrow();
    expect(await Promise.all(deliveries)).toEqual([false]);
  });

  test("resolves false when Hone answers 500", async () => {
    const { tracer, handedOver } = createRecordingTracer();
    const { fetchFunction } = createRecordingFetch(500);
    const { dependencies, deliveries } = createDependencies(fetchFunction);

    recordRun(tracer, "hello");
    createSender(dependencies)(handedOver[0] ?? []);

    expect(await Promise.all(deliveries)).toEqual([false]);
  });

  test("does not throw when waitUntil throws", () => {
    const { tracer, handedOver } = createRecordingTracer();
    const { fetchFunction } = createRecordingFetch(204);
    const { dependencies } = createDependencies(fetchFunction);

    recordRun(tracer, "hello");

    expect(() =>
      createSender({
        ...dependencies,
        waitUntil: () => {
          throw new Error("request context is gone");
        },
      })(handedOver[0] ?? []),
    ).not.toThrow();
  });

  test("never throws on an empty list of spans", () => {
    const { fetchFunction } = createRecordingFetch(204);
    const { dependencies, deliveries } = createDependencies(fetchFunction);

    expect(() => createSender(dependencies)([])).not.toThrow();
    expect(deliveries).toHaveLength(0);
  });
});
