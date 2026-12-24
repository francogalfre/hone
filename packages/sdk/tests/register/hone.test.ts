import { afterAll, describe, expect, test } from "bun:test";

import { registerHone } from "@hone/sdk";
import { MOCK_ANSWER, runMockAgent } from "@hone/sdk/tests/helpers/agent";
import { VALID_TOKEN } from "@hone/sdk/tests/helpers/dependencies";
import { startIngestServer, waitForRequests } from "@hone/sdk/tests/helpers/server";

const SETTLE_TIME_IN_MILLISECONDS = 300;

const server = startIngestServer("accepting");
const previousUrl = process.env.HONE_URL;
const previousToken = process.env.HONE_TOKEN;

afterAll(() => {
  server.stop();
  process.env.HONE_URL = previousUrl;
  process.env.HONE_TOKEN = previousToken;
});

describe("registerHone", () => {
  test("registers once even when called twice, so a run is sent once", async () => {
    process.env.HONE_URL = server.url;
    process.env.HONE_TOKEN = VALID_TOKEN;

    registerHone();
    registerHone();

    const answer = await runMockAgent({
      integration: undefined,
      prompt: "hello",
      conversationId: "conv_1",
    });

    await waitForRequests(server, 1);
    await new Promise((resolve) => setTimeout(resolve, SETTLE_TIME_IN_MILLISECONDS));

    expect(answer).toBe(MOCK_ANSWER);
    expect(server.requests).toHaveLength(1);
    expect(server.requests[0]?.authorization).toBe(`Bearer ${VALID_TOKEN}`);
  });
});
