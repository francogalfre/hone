import { describe, expect, test } from "bun:test";

import { handleNightlyRequest } from "@/controllers/nightly";
import type { NightlyRouteCollaborators, StartNightlyRequest } from "@/schemas/nightly";

const SECRET = "s".repeat(20);
const SCHEDULED_AT = "2026-12-25T03:07:00.000Z";

function buildCollaborators(cronSecret: string | null, started: StartNightlyRequest[]) {
  const collaborators: NightlyRouteCollaborators = {
    cronSecret,
    startNightly: async (request) => {
      started.push(request);

      return { runId: "wrun_1", isDuplicate: false };
    },
  };

  return collaborators;
}

function buildRequest(headers: Record<string, string>): Request {
  return new Request("http://localhost/api/nightly", { method: "GET", headers });
}

const SCHEDULE_HEADERS = { "ce-id": "execution-1", "ce-vssscheduledat": SCHEDULED_AT };

describe("handleNightlyRequest", () => {
  test("answers 503 while the secret is not set, even for a request with a bearer", async () => {
    const started: StartNightlyRequest[] = [];
    const request = buildRequest({ authorization: `Bearer ${SECRET}`, ...SCHEDULE_HEADERS });

    const response = await handleNightlyRequest(request, buildCollaborators(null, started));

    expect(response.status).toBe(503);
    expect(started).toEqual([]);
  });

  test("answers 401 without the secret or with a wrong one", async () => {
    const started: StartNightlyRequest[] = [];
    const collaborators = buildCollaborators(SECRET, started);

    const missing = await handleNightlyRequest(buildRequest(SCHEDULE_HEADERS), collaborators);
    const wrong = await handleNightlyRequest(
      buildRequest({ authorization: `Bearer ${SECRET}x`, ...SCHEDULE_HEADERS }),
      collaborators,
    );
    const wrongScheme = await handleNightlyRequest(
      buildRequest({ authorization: `Basic ${SECRET}`, ...SCHEDULE_HEADERS }),
      collaborators,
    );

    expect([missing.status, wrong.status, wrongScheme.status]).toEqual([401, 401, 401]);
    expect(missing.headers.get("www-authenticate")).toBe("Bearer");
    expect(started).toEqual([]);
  });

  test("answers 400 when the schedule headers are missing or malformed", async () => {
    const started: StartNightlyRequest[] = [];
    const collaborators = buildCollaborators(SECRET, started);
    const authorization = `Bearer ${SECRET}`;

    const missing = await handleNightlyRequest(buildRequest({ authorization }), collaborators);
    const malformed = await handleNightlyRequest(
      buildRequest({ authorization, "ce-id": "a b", "ce-vssscheduledat": "yesterday" }),
      collaborators,
    );

    expect([missing.status, malformed.status]).toEqual([400, 400]);
    expect(started).toEqual([]);
  });

  test("starts the workflow for the scheduled time and the execution", async () => {
    const started: StartNightlyRequest[] = [];
    const request = buildRequest({ authorization: `Bearer ${SECRET}`, ...SCHEDULE_HEADERS });

    const response = await handleNightlyRequest(request, buildCollaborators(SECRET, started));

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ runId: "wrun_1", isDuplicate: false });
    expect(started).toEqual([{ executionId: "execution-1", scheduledAtIso: SCHEDULED_AT }]);
  });
});
