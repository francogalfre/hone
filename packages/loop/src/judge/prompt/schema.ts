import type { Outcome } from "@hone/sdk/trace/schema";

export type OmittedMessages = { omittedMessageCount: number };

export type OmittedSteps = { omittedStepCount: number; omittedFailedStepCount: number };

export type OmittedGap = { entryCount: number; failedEntryCount: number };

export type EvidenceMessage = { role: string; text: string };

export type EvidenceModelStep = {
  kind: "model";
  name: string;
  outcome: Outcome;
  failureReason: string | null;
  answer: string;
};

export type EvidenceToolStep = {
  kind: "tool";
  name: string;
  outcome: Outcome;
  failureReason: string | null;
  arguments: string;
  response: string | null;
};

export type EvidenceStep = EvidenceModelStep | EvidenceToolStep;

export type Evidence = {
  outcome: Outcome;
  failureReason: string | null;
  instructions: string;
  messages: (EvidenceMessage | OmittedMessages)[];
  steps: (EvidenceStep | OmittedSteps)[];
};

export type ShortenText = (text: string) => string;

export type DescribeEntriesRequest<Entry, Described, Omitted> = {
  entries: Entry[];
  maximumShown: number;
  isFailed: (entry: Entry) => boolean;
  describe: (entry: Entry) => Described;
  describeGap: (gap: OmittedGap) => Omitted;
};
