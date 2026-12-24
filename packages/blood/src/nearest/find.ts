import { writeNormalizedRows } from "@hone/blood/nearest/fill";
import { getNearestExports } from "@hone/blood/nearest/instance";
import { allocateBlock, readBlockSize, readLayout, releaseBlock } from "@hone/blood/nearest/memory";
import { roundUpToStep } from "@hone/blood/nearest/pad";
import { readNearestVectors } from "@hone/blood/nearest/read";
import type {
  NearestBuffers,
  NearestExports,
  NearestLayout,
  NearestRequest,
  NearestVector,
} from "@hone/blood/nearest/schema";
import { validateNearestRequest } from "@hone/blood/nearest/validate";

export async function findNearestVectors(request: NearestRequest): Promise<NearestVector[]> {
  const checked = validateNearestRequest(request);
  const nearest = getNearestExports();
  const vectorCount = checked.vectors.length / checked.dimensions;
  const paddedDimensions = roundUpToStep(checked.dimensions);
  const blockSizeInBytes = readBlockSize(vectorCount, paddedDimensions);
  const buffers = allocateBlock(nearest, { blockSizeInBytes, vectorCount, paddedDimensions });

  try {
    return runKernel(nearest, checked, buffers);
  } finally {
    releaseBlock(nearest, buffers);
  }
}

function runKernel(
  nearest: NearestExports,
  request: NearestRequest,
  buffers: NearestBuffers,
): NearestVector[] {
  const { blockPointer, vectorCount, paddedDimensions } = buffers;
  const layout = readLayout(buffers);
  const vectors = new Float32Array(nearest.memory.buffer, blockPointer, layout.vectorsLength);

  writeNormalizedRows(vectors, request, paddedDimensions);

  const status = callKernel(nearest, buffers, layout);

  if (status !== 0) throw new Error("the nearest module refused its arguments");

  return readNearestVectors(
    new Uint32Array(nearest.memory.buffer, layout.indexesPointer, vectorCount),
    new Float32Array(nearest.memory.buffer, layout.similaritiesPointer, vectorCount),
  );
}

function callKernel(
  nearest: NearestExports,
  buffers: NearestBuffers,
  layout: NearestLayout,
): number {
  const { blockPointer, vectorCount, paddedDimensions } = buffers;

  return nearest.nearest_simd(
    blockPointer,
    layout.vectorsLength,
    vectorCount,
    paddedDimensions,
    layout.indexesPointer,
    vectorCount,
    layout.similaritiesPointer,
    vectorCount,
  );
}
