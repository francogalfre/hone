import {
  FLOAT_BYTES,
  MAXIMUM_PADDED_BYTES,
  MINIMUM_VECTOR_COUNT,
} from "@hone/blood/nearest/limits";
import { nearestRequestSchema } from "@hone/blood/nearest/schema";
import type { NearestRequest } from "@hone/blood/nearest/schema";
import { roundUpToStep } from "@hone/blood/nearest/pad";

const checkedRequestSchema = nearestRequestSchema.superRefine((request, context) => {
  const message = findProblem(request);

  if (message !== undefined) context.addIssue({ code: "custom", message, path: ["vectors"] });
});

export function validateNearestRequest(request: NearestRequest): NearestRequest {
  return checkedRequestSchema.parse(request);
}

function findProblem(request: NearestRequest): string | undefined {
  const { vectors, dimensions } = request;

  if (vectors.length % dimensions !== 0) return "length must be a multiple of dimensions";
  if (vectors.length / dimensions < MINIMUM_VECTOR_COUNT) return "needs at least two vectors";
  if (readPaddedBytes(request) > MAXIMUM_PADDED_BYTES) return "exceeds the memory cap";

  return vectors.every(Number.isFinite) ? undefined : "values must be finite";
}

function readPaddedBytes(request: NearestRequest): number {
  const vectorCount = request.vectors.length / request.dimensions;

  return vectorCount * roundUpToStep(request.dimensions) * FLOAT_BYTES;
}
