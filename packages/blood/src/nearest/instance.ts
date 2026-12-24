import { readFileSync } from "node:fs";

import { MODULE_URL_PATH } from "@hone/blood/nearest/limits";
import { nearestExportsSchema } from "@hone/blood/nearest/schema";
import type { NearestExports } from "@hone/blood/nearest/schema";

let sharedExports: NearestExports | undefined;

export function getNearestExports(): NearestExports {
  sharedExports ??= instantiateNearestModule();

  return sharedExports;
}

function instantiateNearestModule(): NearestExports {
  const bytes = readFileSync(new URL(MODULE_URL_PATH, import.meta.url));
  const instance = new WebAssembly.Instance(new WebAssembly.Module(bytes), {});

  return nearestExportsSchema.parse(instance.exports);
}
