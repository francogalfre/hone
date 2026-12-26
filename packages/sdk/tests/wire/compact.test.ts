import { describe, expect, test } from "bun:test";

import { loadBatch } from "@hone/sdk/tests/fixtures/load";
import { readOperation } from "@hone/sdk/trace/attributes";
import { readRun } from "@hone/sdk/trace/read";
import { flattenSpans } from "@hone/sdk/trace/spans";
import { compactBatch } from "@hone/sdk/wire/compact";
import type { Span } from "@hone/sdk/wire/schema";

const FIXTURE_NAMES = ["completed", "stream", "tool", "model", "nested"];

function toolSpans(spans: Span[]): Span[] {
  return spans.filter((span) => readOperation(span) === "execute_tool");
}

describe("compactBatch", () => {
  test.each(FIXTURE_NAMES)("keeps the recorded run of the %s fixture identical", async (name) => {
    const batch = await loadBatch(name);

    expect(readRun(compactBatch(batch))).toEqual(readRun(batch));
  });

  test("shrinks a batch whose model calls repeat the history", async () => {
    const batch = await loadBatch("completed");

    expect(JSON.stringify(compactBatch(batch)).length).toBeLessThan(JSON.stringify(batch).length);
  });

  test("removes the messages and the instructions from every model span but not from the root", async () => {
    const spans = flattenSpans(compactBatch(await loadBatch("completed")));
    const keys = (operation: string) =>
      spans
        .filter((span) => readOperation(span) === operation)
        .flatMap((span) => span.attributes.map((attribute) => attribute.key));

    expect(keys("chat")).not.toContain("gen_ai.input.messages");
    expect(keys("chat")).not.toContain("gen_ai.system_instructions");
    expect(keys("chat")).toContain("gen_ai.output.messages");
    expect(keys("invoke_agent")).toContain("gen_ai.input.messages");
    expect(keys("invoke_agent")).toContain("gen_ai.system_instructions");
  });

  test("keeps the tool definitions only on the first model span", async () => {
    const spans = flattenSpans(compactBatch(await loadBatch("completed")));
    const withDefinitions = spans.filter((span) =>
      span.attributes.some((attribute) => attribute.key === "gen_ai.tool.definitions"),
    );

    expect(withDefinitions.map((span) => span.spanId)).toEqual(["aa3b3a9d126c6e42"]);
  });

  test("does not change the tool spans", async () => {
    const batch = await loadBatch("completed");
    expect(toolSpans(flattenSpans(compactBatch(batch)))).toEqual(toolSpans(flattenSpans(batch)));
  });
});
