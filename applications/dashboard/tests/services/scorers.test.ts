import { describe, expect, test } from "bun:test";

import { loadDefaultScorers } from "@/services/scorers";

describe("loadDefaultScorers", () => {
  test("finds the default scorer files from the application folder", async () => {
    const scorers = await loadDefaultScorers();

    expect(scorers.map((scorer) => scorer.name).toSorted()).toEqual(["task", "tone", "tools"]);
    expect(scorers.every((scorer) => scorer.version.length > 0)).toBe(true);
  });
});
