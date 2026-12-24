import type { NearestRequest } from "@hone/blood/nearest/schema";

export function writeNormalizedRows(
  destination: Float32Array,
  request: NearestRequest,
  paddedDimensions: number,
): void {
  const vectorCount = request.vectors.length / request.dimensions;

  destination.fill(0);

  for (let row = 0; row < vectorCount; row += 1) {
    const start = row * request.dimensions;
    const source = request.vectors.subarray(start, start + request.dimensions);
    const target = destination.subarray(row * paddedDimensions);

    writeNormalizedRow(source, target);
  }
}

function writeNormalizedRow(source: Float32Array, target: Float32Array): void {
  const norm = Math.sqrt(source.reduce((sum, entry) => sum + entry * entry, 0));
  const scale = norm > 0 ? 1 / norm : 0;

  source.forEach((entry, position) => {
    target[position] = entry * scale;
  });
}
