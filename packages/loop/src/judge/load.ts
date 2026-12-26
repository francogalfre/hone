import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { SCORER_FILE_SUFFIX } from "@hone/loop/judge/patterns";
import { parseScorer } from "@hone/loop/judge/scorer";
import type { Scorer } from "@hone/loop/judge/schema";

export async function loadScorers(folder: string): Promise<Scorer[]> {
  const fileNames = await listScorerFileNames(folder);

  if (fileNames.length === 0) {
    throw new Error(
      `${folder}: no scorer files found, expected at least one ${SCORER_FILE_SUFFIX} file`,
    );
  }

  const contents = await Promise.all(
    fileNames.map((fileName) => readFile(join(folder, fileName), "utf8")),
  );
  const scorers = fileNames.map((fileName, index) =>
    parseScorer({ fileName, content: contents[index] ?? "" }),
  );

  ensureScorerNamesAreUnique(scorers);

  return scorers;
}

async function listScorerFileNames(folder: string): Promise<string[]> {
  const entries = await readdir(folder, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(SCORER_FILE_SUFFIX))
    .map((entry) => entry.name)
    .toSorted();
}

function ensureScorerNamesAreUnique(scorers: Scorer[]): void {
  const fileNameByScorerName = new Map<string, string>();

  for (const scorer of scorers) {
    const firstFileName = fileNameByScorerName.get(scorer.name);

    if (firstFileName) {
      throw new Error(
        `${scorer.fileName}: name: the scorer name "${scorer.name}" is already used by ${firstFileName}`,
      );
    }

    fileNameByScorerName.set(scorer.name, scorer.fileName);
  }
}
