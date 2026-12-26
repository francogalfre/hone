import { join } from "node:path";

import { loadScorers } from "@hone/loop/judge/load";
import type { Scorer } from "@hone/loop/judge/schema";

const SCORERS_FOLDER_FROM_APPLICATION = join("..", "..", "packages", "loop", "scorers");

export function loadDefaultScorers(): Promise<Scorer[]> {
  return loadScorers(join(process.cwd(), SCORERS_FOLDER_FROM_APPLICATION));
}
