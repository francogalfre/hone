import { LANES_PER_STEP } from "@hone/blood/nearest/limits";

export function roundUpToStep(dimensions: number): number {
  return Math.ceil(dimensions / LANES_PER_STEP) * LANES_PER_STEP;
}
