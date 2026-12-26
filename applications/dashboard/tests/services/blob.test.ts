import { describe, expect, test } from "bun:test";

import { buildTracePathname } from "@/services/blob";

describe("buildTracePathname", () => {
  test("places the trace of a run in the traces folder", () => {
    expect(buildTracePathname("abc-def")).toBe("traces/abc-def.json");
  });
});
