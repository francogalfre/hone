import { describe, expect, test } from "bun:test";

import { nextConfiguration } from "@/../next.config";

describe("next configuration headers", () => {
  test("sends no referrer from the GitHub page, whose address holds the code", async () => {
    const rules = (await nextConfiguration.headers?.()) ?? [];
    const rule = rules.find((candidate) => candidate.source === "/github");

    expect(rule?.headers).toEqual([{ key: "Referrer-Policy", value: "no-referrer" }]);
  });

  test("ships the scorer files with the workflow route and the run page", () => {
    const includes = nextConfiguration.outputFileTracingIncludes ?? {};

    expect(includes["/.well-known/workflow/v1/flow"]).toEqual(["../../packages/loop/scorers/*.md"]);
    expect(includes["/runs/[id]"]).toEqual(["../../packages/loop/scorers/*.md"]);
  });
});
