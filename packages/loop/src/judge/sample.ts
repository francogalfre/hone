import { createHash } from "node:crypto";

import type { SampleRunRequest } from "@hone/loop/judge/schema";

const SAMPLE_ALGORITHM = "sha256";
const KEY_SEPARATOR = "\u0000";
const BYTES_USED_FOR_POSITION = 6;
const POSITION_RANGE = 2 ** (BYTES_USED_FOR_POSITION * 8);

export function isRunSampled(request: SampleRunRequest): boolean {
  return readSamplePosition(request.runId, request.scorerName) < request.sampleRate;
}

function readSamplePosition(runId: string, scorerName: string): number {
  const digest = createHash(SAMPLE_ALGORITHM)
    .update(`${scorerName}${KEY_SEPARATOR}${runId}`)
    .digest();

  return digest.readUIntBE(0, BYTES_USED_FOR_POSITION) / POSITION_RANGE;
}
