import { TRACE_EXTENSION, TRACE_FOLDER } from "@/storage/limits";

export function buildTracePathname(runId: string): string {
  return `${TRACE_FOLDER}/${runId}${TRACE_EXTENSION}`;
}
