import { generateText, isStepCount, tool } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { z } from "zod";

import type { MockAgentOptions } from "@hone/sdk/tests/helpers/schema";

const usage = {
  inputTokens: { total: 5, noCache: 5, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 3, text: 3, reasoning: 0 },
};

const ANSWER = "Ana has a cleaning on friday at 10:00.";

export function createMockModel(): MockLanguageModelV4 {
  let calls = 0;

  return new MockLanguageModelV4({
    doGenerate: async () => {
      calls += 1;

      if (calls === 1) {
        return {
          content: [
            {
              type: "tool-call",
              toolCallId: "call_1",
              toolName: "lookupAppointment",
              input: JSON.stringify({ patient: "Ana" }),
            },
          ],
          finishReason: { unified: "tool-calls", raw: undefined },
          usage,
          warnings: [],
        };
      }

      return {
        content: [{ type: "text", text: ANSWER }],
        finishReason: { unified: "stop", raw: undefined },
        usage,
        warnings: [],
      };
    },
  });
}

export async function runMockAgent(options: MockAgentOptions): Promise<string> {
  const telemetry = {
    functionId: "test-agent",
    includeRuntimeContext: { conversationId: true },
  };
  const generation = await generateText({
    model: createMockModel(),
    system: "You are the scheduling assistant of a dental clinic.",
    prompt: options.prompt,
    stopWhen: isStepCount(3),
    runtimeContext: { conversationId: options.conversationId },
    telemetry:
      options.integration === undefined
        ? telemetry
        : { ...telemetry, integrations: [options.integration] },
    tools: {
      lookupAppointment: tool({
        description: "Finds an appointment",
        inputSchema: z.object({ patient: z.string() }),
        execute: async () => ({ time: "10:00" }),
      }),
    },
  });

  return generation.text;
}

export const MOCK_ANSWER = ANSWER;

export function createTextModel(text: string): MockLanguageModelV4 {
  return new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: "text", text }],
      finishReason: { unified: "stop", raw: undefined },
      usage,
      warnings: [],
    }),
  });
}
