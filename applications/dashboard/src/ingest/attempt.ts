import { UNKNOWN_ERROR_NAME } from "@/ingest/limits";
import type { IngestCollaborators } from "@/ingest/schema";

export async function attemptToSave(
  collaborators: IngestCollaborators,
  eventName: string,
  save: () => Promise<void>,
): Promise<boolean> {
  try {
    await save();

    return true;
  } catch (error) {
    const errorName = error instanceof Error ? error.name : UNKNOWN_ERROR_NAME;

    collaborators.logEvent({ name: eventName, errorName });

    return false;
  }
}
