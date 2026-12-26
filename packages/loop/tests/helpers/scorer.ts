export const VALID_SCORER_FILE_NAME = "valid.md";

export const VALID_SCORER_CONTENT = `---
name: valid
description: A scorer used in tests.
stage: run
threshold: 0.5
sampleRate: 0.25
labels:
  - name: good
    score: 1
    definition: The run is good.
    example: A good run.
  - name: bad
    score: 0
    definition: The run is bad.
    example: A bad run.
---

Judge the run.
`;

export function replaceInValidScorer(searchText: string, replacement: string): string {
  if (!VALID_SCORER_CONTENT.includes(searchText)) {
    throw new Error(`the valid scorer does not contain ${searchText}`);
  }

  return VALID_SCORER_CONTENT.replace(searchText, replacement);
}
