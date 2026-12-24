import { MockLanguageModelV4 } from "ai/test";

export const MOCK_MODEL_ID = "recorded-judge";
export const RECORDED_INPUT_TOKENS = 1200;
export const RECORDED_OUTPUT_TOKENS = 80;

export function createRecordedModel(
  answerText: string,
  isUsageReported = true,
): MockLanguageModelV4 {
  const inputTokens = isUsageReported ? RECORDED_INPUT_TOKENS : undefined;
  const outputTokens = isUsageReported ? RECORDED_OUTPUT_TOKENS : undefined;

  return new MockLanguageModelV4({
    modelId: MOCK_MODEL_ID,
    doGenerate: {
      content: [{ type: "text", text: answerText }],
      finishReason: { unified: "stop", raw: undefined },
      usage: {
        inputTokens: {
          total: inputTokens,
          noCache: inputTokens,
          cacheRead: undefined,
          cacheWrite: undefined,
        },
        outputTokens: {
          total: outputTokens,
          text: outputTokens,
          reasoning: undefined,
        },
      },
      warnings: [],
    },
  });
}
