import { afterEach, beforeAll, describe, expect, test } from "bun:test";

import { context, trace } from "@opentelemetry/api";
import { BasicTracerProvider } from "@opentelemetry/sdk-trace-base";
import { generateText, isStepCount, tool } from "ai";
import { z } from "zod";

import { createHoneIntegration } from "@hone/sdk/register/setup";
import {
  MOCK_ANSWER,
  createMockModel,
  createTextModel,
  runMockAgent,
} from "@hone/sdk/tests/helpers/agent";
import { installAsyncContextManager } from "@hone/sdk/tests/helpers/context";
import { VALID_TOKEN, createTestDependencies } from "@hone/sdk/tests/helpers/dependencies";
import type { IngestBehavior, IngestServer } from "@hone/sdk/tests/helpers/schema";
import { startIngestServer, waitForRequests } from "@hone/sdk/tests/helpers/server";
import { readRun } from "@hone/sdk/trace/read";
import { flattenSpans } from "@hone/sdk/trace/spans";
import { spanBatchSchema } from "@hone/sdk/wire/schema";

const startedServers: IngestServer[] = [];

function startServer(behavior: IngestBehavior): IngestServer {
  const server = startIngestServer(behavior);

  startedServers.push(server);

  return server;
}

function readBatches(server: IngestServer) {
  return server.requests.map((request) => spanBatchSchema.parse(JSON.parse(request.body)));
}

beforeAll(installAsyncContextManager);

afterEach(() => {
  startedServers.splice(0).forEach((server) => server.stop());
});

describe("createHoneIntegration", () => {
  test("sends the run of a real generateText call to the ingest endpoint", async () => {
    const server = startServer("accepting");
    const { dependencies, deliveries } = createTestDependencies({
      HONE_URL: server.url,
      HONE_TOKEN: VALID_TOKEN,
    });
    const integration = createHoneIntegration(dependencies);

    const answer = await runMockAgent({
      integration,
      prompt: "When is Ana's appointment?",
      conversationId: "conv_1",
    });

    await Promise.all(deliveries);

    expect(answer).toBe(MOCK_ANSWER);
    expect(server.requests).toHaveLength(1);
    expect(server.requests[0]?.path).toBe("/api/ingest");
    expect(server.requests[0]?.authorization).toBe(`Bearer ${VALID_TOKEN}`);

    const run = readRun(readBatches(server)[0] ?? { resourceSpans: [] });

    expect(run?.agent).toBe("test-agent");
    expect(run?.conversationId).toBe("conv_1");
    expect(run?.steps.map((step) => step.kind).toSorted()).toEqual(["model", "model", "tool"]);
    expect(run?.messages.at(-1)?.text).toBe(MOCK_ANSWER);
  });

  test("redacts the email and the key a user typed before sending", async () => {
    const server = startServer("accepting");
    const { dependencies, deliveries } = createTestDependencies({
      HONE_URL: server.url,
      HONE_TOKEN: VALID_TOKEN,
    });

    await runMockAgent({
      integration: createHoneIntegration(dependencies),
      prompt: "I am ana@example.com and my key is sk-abcdefghijklmnopqrstuvwxyz0123",
      conversationId: "conv_1",
    });
    await Promise.all(deliveries);

    expect(server.requests[0]?.body).not.toContain("ana@example.com");
    expect(server.requests[0]?.body).not.toContain("sk-abcdefghijklmnopqrstuvwxyz0123");
    expect(server.requests[0]?.body).toContain("[email]");
  });

  test("gives two calls in the same trace two batches with two run ids", async () => {
    const server = startServer("accepting");
    const { dependencies, deliveries } = createTestDependencies({
      HONE_URL: server.url,
      HONE_TOKEN: VALID_TOKEN,
    });
    const integration = createHoneIntegration(dependencies);
    const requestSpan = new BasicTracerProvider().getTracer("user").startSpan("GET /api/chat");

    await context.with(trace.setSpan(context.active(), requestSpan), async () => {
      await runMockAgent({ integration, prompt: "first", conversationId: "conv_1" });
      await runMockAgent({ integration, prompt: "second", conversationId: "conv_1" });
    });
    await Promise.all(deliveries);

    const batches = readBatches(server);
    const runs = batches.map((batch) => readRun(batch));

    expect(batches).toHaveLength(2);
    expect(flattenSpans(batches[0] ?? { resourceSpans: [] })[0]?.traceId).toBe(
      requestSpan.spanContext().traceId,
    );
    expect(new Set(runs.map((run) => run?.id)).size).toBe(2);
    expect(runs.every((run) => run?.steps.length === 3)).toBe(true);
  });

  test("keeps an agent called inside a tool in the run of the outer agent", async () => {
    const server = startServer("accepting");
    const { dependencies, deliveries } = createTestDependencies({
      HONE_URL: server.url,
      HONE_TOKEN: VALID_TOKEN,
    });
    const integration = createHoneIntegration(dependencies);

    await generateText({
      model: createMockModel(),
      prompt: "outer",
      telemetry: { functionId: "outer", integrations: integration ? [integration] : [] },
      tools: {
        lookupAppointment: tool({
          description: "Asks a sub agent",
          inputSchema: z.object({ patient: z.string() }),
          execute: async () => {
            const inner = await generateText({
              model: createTextModel("sub answer"),
              prompt: "inner",
              telemetry: { functionId: "inner", integrations: integration ? [integration] : [] },
            });

            return inner.text;
          },
        }),
      },
      stopWhen: isStepCount(3),
    });
    await Promise.all(deliveries);

    const run = readRun(readBatches(server)[0] ?? { resourceSpans: [] });

    expect(server.requests).toHaveLength(1);
    expect(run?.agent).toBe("outer");
    expect(run?.steps.map((step) => step.kind).toSorted()).toEqual([
      "model",
      "model",
      "model",
      "tool",
    ]);
  });

  test("leaves the answer intact when Hone is down", async () => {
    const server = startServer("accepting");
    const url = server.url;

    server.stop();

    const { dependencies, deliveries } = createTestDependencies({
      HONE_URL: url,
      HONE_TOKEN: VALID_TOKEN,
    });
    const answer = await runMockAgent({
      integration: createHoneIntegration(dependencies),
      prompt: "hello",
      conversationId: "conv_1",
    });

    expect(answer).toBe(MOCK_ANSWER);
    expect(await Promise.all(deliveries)).toEqual([false]);
  });

  test("leaves the answer intact when Hone answers 500", async () => {
    const server = startServer("failing");
    const { dependencies, deliveries } = createTestDependencies({
      HONE_URL: server.url,
      HONE_TOKEN: VALID_TOKEN,
    });
    const answer = await runMockAgent({
      integration: createHoneIntegration(dependencies),
      prompt: "hello",
      conversationId: "conv_1",
    });

    expect(answer).toBe(MOCK_ANSWER);
    expect(await Promise.all(deliveries)).toEqual([false]);
    expect(server.requests).toHaveLength(1);
  });

  test("answers without waiting for a Hone that hangs, then gives up after the timeout", async () => {
    const server = startServer("hanging");
    const { dependencies, deliveries } = createTestDependencies({
      HONE_URL: server.url,
      HONE_TOKEN: VALID_TOKEN,
    });
    const integration = createHoneIntegration(dependencies);
    const startedAt = performance.now();
    const answer = await runMockAgent({ integration, prompt: "hello", conversationId: "conv_1" });
    const answeredAfter = performance.now() - startedAt;

    expect(answer).toBe(MOCK_ANSWER);
    expect(answeredAfter).toBeLessThan(1000);

    await waitForRequests(server, 1);

    expect(await Promise.all(deliveries)).toEqual([false]);
    expect(performance.now() - startedAt).toBeLessThan(4500);
  });

  test("warns once with the variable names only and records nothing when variables are missing", async () => {
    const { dependencies, warnings, deliveries } = createTestDependencies({
      HONE_URL: "https://hone.example.com",
      HONE_TOKEN: "super-secret-but-too-short",
    });
    const integration = createHoneIntegration(dependencies);
    const answer = await runMockAgent({ integration, prompt: "hello", conversationId: "conv_1" });

    expect(integration).toBeUndefined();
    expect(answer).toBe(MOCK_ANSWER);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("HONE_TOKEN");
    expect(warnings[0]).not.toContain("HONE_URL");
    expect(warnings[0]).not.toContain("super-secret-but-too-short");
    expect(deliveries).toHaveLength(0);
  });

  test("names both variables when the environment is empty", () => {
    const { dependencies, warnings } = createTestDependencies({});

    expect(createHoneIntegration(dependencies)).toBeUndefined();
    expect(warnings[0]).toContain("HONE_URL, HONE_TOKEN");
  });

  test("does nothing and does not warn in the Edge runtime", () => {
    const { dependencies, warnings } = createTestDependencies({ NEXT_RUNTIME: "edge" });

    expect(createHoneIntegration(dependencies)).toBeUndefined();
    expect(warnings).toHaveLength(0);
  });
});
