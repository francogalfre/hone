import type { NearestVector } from "@hone/blood/nearest/schema";

export function readAt(values: Float32Array | Uint32Array, position: number): number {
  const entry = values.at(position);

  if (entry === undefined) throw new RangeError("position " + position + " is outside the result");

  return entry;
}

export function readNearestVectors(
  indexes: Uint32Array,
  similarities: Float32Array,
): NearestVector[] {
  return Array.from(indexes, (nearestIndex, position) => ({
    nearestIndex,
    similarity: readAt(similarities, position),
  }));
}
