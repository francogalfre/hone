import { describeKeptEntries } from "@hone/loop/judge/prompt/keep";
import { MAXIMUM_MESSAGES_SHOWN, MAXIMUM_STEPS_SHOWN } from "@hone/loop/judge/prompt/limits";
import type {
  Evidence,
  EvidenceMessage,
  EvidenceStep,
  ShortenText,
} from "@hone/loop/judge/prompt/schema";
import type { RecordedMessage, RecordedRun, RecordedStep } from "@hone/sdk/trace/schema";

export function buildEvidence(run: RecordedRun, shorten: ShortenText): Evidence {
  return {
    outcome: run.outcome,
    failureReason: shortenOptional(run.failureReason, shorten),
    instructions: shorten(run.instructions),
    messages: describeKeptEntries({
      entries: run.messages,
      maximumShown: MAXIMUM_MESSAGES_SHOWN,
      isFailed: () => false,
      describe: (message) => describeMessage(message, shorten),
      describeGap: (gap) => ({ omittedMessageCount: gap.entryCount }),
    }),
    steps: describeKeptEntries({
      entries: run.steps,
      maximumShown: MAXIMUM_STEPS_SHOWN,
      isFailed: (step) => step.outcome === "failed",
      describe: (step) => describeStep(step, shorten),
      describeGap: (gap) => ({
        omittedStepCount: gap.entryCount,
        omittedFailedStepCount: gap.failedEntryCount,
      }),
    }),
  };
}

function describeMessage(message: RecordedMessage, shorten: ShortenText): EvidenceMessage {
  return { role: shorten(message.role), text: shorten(message.text) };
}

function describeStep(step: RecordedStep, shorten: ShortenText): EvidenceStep {
  const common = {
    name: shorten(step.name),
    outcome: step.outcome,
    failureReason: shortenOptional(step.failureReason, shorten),
  };

  if (step.kind === "model") {
    return { kind: "model", ...common, answer: shorten(step.answer) };
  }

  return {
    kind: "tool",
    ...common,
    arguments: shorten(step.arguments),
    response: shortenOptional(step.response, shorten),
  };
}

function shortenOptional(text: string | null, shorten: ShortenText): string | null {
  return text === null ? null : shorten(text);
}
