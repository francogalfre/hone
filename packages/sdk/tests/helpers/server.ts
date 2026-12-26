import type { IngestBehavior, IngestServer, ReceivedRequest } from "@hone/sdk/tests/helpers/schema";

const HANGING_DURATION_IN_MILLISECONDS = 20_000;

export function startIngestServer(behavior: IngestBehavior): IngestServer {
  const requests: ReceivedRequest[] = [];
  const server = Bun.serve({
    port: 0,
    fetch: async (request) => {
      requests.push({
        authorization: request.headers.get("authorization"),
        path: new URL(request.url).pathname,
        body: await request.text(),
      });

      if (behavior === "hanging") {
        await new Promise((resolve) => setTimeout(resolve, HANGING_DURATION_IN_MILLISECONDS));
      }

      return new Response(null, { status: behavior === "failing" ? 500 : 204 });
    },
  });

  return {
    url: `http://localhost:${server.port}`,
    requests,
    stop: () => void server.stop(true),
  };
}

const POLL_INTERVAL_IN_MILLISECONDS = 10;
const WAIT_LIMIT_IN_MILLISECONDS = 3000;

export function waitForRequests(server: IngestServer, count: number): Promise<void> {
  return pollForRequests(server, count, Date.now() + WAIT_LIMIT_IN_MILLISECONDS);
}

async function pollForRequests(
  server: IngestServer,
  count: number,
  deadline: number,
): Promise<void> {
  if (server.requests.length >= count || Date.now() >= deadline) return;

  await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_IN_MILLISECONDS));

  return pollForRequests(server, count, deadline);
}
