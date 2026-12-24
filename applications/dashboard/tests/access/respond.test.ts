import { describe, expect, test } from "bun:test";

import { respondToDecision } from "@/access/respond";

describe("respondToDecision", () => {
  test("asks for a Basic password with status 401", () => {
    const response = respondToDecision("unauthorized");

    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toContain("Basic");
  });

  test("explains in plain text that Hone is locked with status 503", async () => {
    const response = respondToDecision("unavailable");

    expect(response.status).toBe(503);
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(await response.text()).toContain("HONE_PASSWORD");
  });

  test("lets an allowed request through", () => {
    const response = respondToDecision("allowed");

    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
