import { describe, expect, test } from "bun:test";

import { removeAttribute, setStringAttribute } from "@hone/sdk/tests/helpers/edit";
import { loadBatch } from "@hone/sdk/tests/fixtures/load";
import { readRun } from "@hone/sdk/trace/read";
import { recordedRunSchema } from "@hone/sdk/trace/schema";
import { mapSpans } from "@hone/sdk/wire/map";

const ANSWER = "Ana has a cleaning on friday at 10:00.";
const QUESTION = "When is Ana's appointment on friday?";

describe("readRun", () => {
  test("reads a completed run with its steps in order", async () => {
    const run = readRun(await loadBatch("completed"));

    expect(run?.id).toBe("90807cb235e8c774af0bc4db32db99eb-6ac08d3fd8fd5706");
    expect(run?.agent).toBe("dentist-agent");
    expect(run?.conversationId).toBe("conv_42");
    expect(run?.outcome).toBe("completed");
    expect(run?.failureReason).toBeNull();
    expect(run?.inputTokens).toBe(60);
    expect(run?.outputTokens).toBe(20);
    expect(run?.instructions).toBe("You are the scheduling assistant of a dental clinic.");
    expect(run?.messages).toEqual([
      { role: "user", text: QUESTION },
      { role: "assistant", text: ANSWER },
    ]);
    expect(run?.steps.map((step) => step.kind)).toEqual(["model", "tool", "model"]);
  });

  test("keeps the arguments and the response of a tool call", async () => {
    const run = readRun(await loadBatch("completed"));
    const toolStep = run?.steps.find((step) => step.kind === "tool");

    expect(toolStep?.kind === "tool" && toolStep.arguments).toBe(
      '{"patient":"Ana","day":"friday"}',
    );
    expect(toolStep?.kind === "tool" && toolStep.response).toContain("cleaning");
  });

  test("gives a model step that only calls a tool an empty answer", async () => {
    const run = readRun(await loadBatch("completed"));
    const firstStep = run?.steps[0];

    expect(firstStep?.kind === "model" && firstStep.answer).toBe("");
    expect(firstStep?.kind === "model" && firstStep.inputTokens).toBe(20);
  });

  test("reads a streamed run like a generated one", async () => {
    const run = readRun(await loadBatch("stream"));

    expect(run?.outcome).toBe("completed");
    expect(run?.conversationId).toBeNull();
    expect(run?.steps).toHaveLength(3);
    expect(run?.messages.at(-1)?.text).toBe(ANSWER);
  });

  test("marks a tool that throws as a failed step inside a completed run", async () => {
    const run = readRun(await loadBatch("tool"));
    const failedStep = run?.steps.find((step) => step.outcome === "failed");

    expect(run?.outcome).toBe("completed");
    expect(failedStep?.kind).toBe("tool");
    expect(failedStep?.failureReason).toBe("calendar backend down");
    expect(failedStep?.kind === "tool" && failedStep.response).toBeNull();
  });

  test("marks a run whose model call throws as failed with the reason", async () => {
    const run = readRun(await loadBatch("model"));

    expect(run?.outcome).toBe("failed");
    expect(run?.failureReason).toBe("model exploded: 503 upstream");
    expect(run?.messages).toEqual([{ role: "user", text: QUESTION }]);
    expect(run?.steps).toHaveLength(1);
  });

  test("takes the failure reason from the exception event when the status has no message", async () => {
    const batch = mapSpans(await loadBatch("model"), (span) => ({
      ...span,
      status: { code: 2 },
    }));

    expect(readRun(batch)?.failureReason).toBe("model exploded: 503 upstream");
  });

  test("includes the steps of an agent nested inside a tool", async () => {
    const run = readRun(await loadBatch("nested"));

    expect(run?.id).toBe("c4b6fb599134d89800c66b3526a78631-8f4ac87d9bc37a41");
    expect(run?.steps.map((step) => step.id)).toEqual([
      "063bb8bd4fac1016",
      "400ebdcc1dc72e39",
      "65a0385f8e18a62c",
      "42b8076afbfaa3b8",
    ]);
  });

  test("returns undefined when every agent span has a parent inside the batch", async () => {
    const batch = mapSpans(await loadBatch("completed"), (span) => ({
      ...span,
      parentSpanId: span.parentSpanId ?? "f84f1343c1047759",
    }));

    expect(readRun(batch)).toBeUndefined();
  });

  test("produces a run that satisfies the recorded run schema", async () => {
    const run = readRun(await loadBatch("completed"));

    expect(recordedRunSchema.safeParse(run).success).toBe(true);
  });

  test.each(["{not json", "null", "42", '"text"', "[1,2]", '[{"role":1}]', "[null]", ""])(
    "never throws on the malformed message attribute %p",
    async (malformed) => {
      const batch = setStringAttribute(
        setStringAttribute(
          await loadBatch("completed"),
          "invoke_agent",
          "gen_ai.input.messages",
          malformed,
        ),
        "invoke_agent",
        "gen_ai.system_instructions",
        malformed,
      );

      expect(readRun(batch)?.agent).toBe("dentist-agent");
    },
  );

  test("keeps a message with a readable part when a sibling part is malformed", async () => {
    const batch = setStringAttribute(
      await loadBatch("completed"),
      "invoke_agent",
      "gen_ai.input.messages",
      '[{"role":"user","parts":[{"nonsense":true},{"type":"text","content":"hello"},{"type":"text","content":5}]}]',
    );

    expect(readRun(batch)?.messages[0]).toEqual({ role: "user", text: "hello" });
  });

  test("counts zero tokens when the number is negative or too large to be exact", async () => {
    const batch = await loadBatch("completed");
    const run = readRun(
      mapSpans(batch, (span) => ({
        ...span,
        attributes: [
          { key: "gen_ai.usage.input_tokens", value: { intValue: "9223372036854775808" } },
          { key: "gen_ai.usage.output_tokens", value: { intValue: -5 } },
          ...span.attributes,
        ],
      })),
    );

    expect(run?.inputTokens).toBe(0);
    expect(run?.outputTokens).toBe(0);
  });

  test("falls back to the default agent name when the root has none", async () => {
    const batch = removeAttribute(
      await loadBatch("completed"),
      "invoke_agent",
      "gen_ai.agent.name",
    );

    expect(readRun(batch)?.agent).toBe("agent");
  });
});
