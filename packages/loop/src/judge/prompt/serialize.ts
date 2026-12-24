import { buildEvidence } from "@hone/loop/judge/prompt/evidence";
import {
  ESCAPED_LESS_THAN_SIGN,
  EVIDENCE_CLOSING_TAG,
  EVIDENCE_OPENING_TAG,
  INITIAL_TEXT_BUDGET_CHARACTERS,
  MAXIMUM_EVIDENCE_CHARACTERS,
} from "@hone/loop/judge/prompt/limits";
import { findTextCap, truncateText } from "@hone/loop/judge/prompt/truncate";
import type { RecordedRun } from "@hone/sdk/trace/schema";

const LESS_THAN_SIGN_PATTERN = /</g;

export function renderRun(run: RecordedRun): string {
  const json = serializeWithinLimit(run);

  return `${EVIDENCE_OPENING_TAG}\n${json}\n${EVIDENCE_CLOSING_TAG}`;
}

function serializeWithinLimit(run: RecordedRun): string {
  const lengths: number[] = [];

  buildEvidence(run, (text) => {
    lengths.push(text.length);

    return text;
  });

  let textBudget = INITIAL_TEXT_BUDGET_CHARACTERS;
  let json = serializeWithCap(run, findTextCap(lengths, textBudget));

  while (json.length > MAXIMUM_EVIDENCE_CHARACTERS && textBudget > 0) {
    textBudget = Math.floor(textBudget / 2);
    json = serializeWithCap(run, findTextCap(lengths, textBudget));
  }

  return json;
}

function serializeWithCap(run: RecordedRun, capInCharacters: number): string {
  const evidence = buildEvidence(run, (text) => truncateText(text, capInCharacters));

  return JSON.stringify(evidence, null, 1).replace(LESS_THAN_SIGN_PATTERN, ESCAPED_LESS_THAN_SIGN);
}
