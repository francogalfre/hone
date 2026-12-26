import { createHash } from "node:crypto";

import type { ScorerVersionContent } from "@hone/loop/judge/schema";

const VERSION_ALGORITHM = "sha256";
const VERSION_LENGTH_IN_HEXADECIMAL_CHARACTERS = 16;

export function computeScorerVersion(content: ScorerVersionContent): string {
  const normalized = JSON.stringify({
    name: content.name,
    description: content.description,
    stage: content.stage,
    threshold: content.threshold,
    labels: content.labels.map((label) => [
      label.name,
      label.score,
      label.definition,
      label.example,
    ]),
    rubric: content.rubric,
  });

  return createHash(VERSION_ALGORITHM)
    .update(normalized)
    .digest("hex")
    .slice(0, VERSION_LENGTH_IN_HEXADECIMAL_CHARACTERS);
}
