import { describe, expect, test } from "bun:test";

import { GET } from "@/app/api/health/route";

describe("health route", () => {
  test("answers ok with status 200", async () => {
    const response = GET();

    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ status: "ok" });
  });
});
