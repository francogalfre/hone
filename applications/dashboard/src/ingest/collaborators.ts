import { insertRun } from "@hone/database/runs/insert";

import { readEnvironment } from "@/environment/read";
import { writeEventToStandardError } from "@/ingest/log";
import type { IngestCollaborators } from "@/ingest/schema";
import { createBlobStorage } from "@/storage/blob";
import { getDatabase } from "@/storage/database";

export function createIngestCollaborators(): IngestCollaborators {
  const environment = readEnvironment(process.env);
  const storage = createBlobStorage(environment.blobReadWriteToken);

  return {
    expectedToken: environment.ingestToken,
    saveTrace: storage.saveTrace,
    saveRun: (request) => insertRun(getDatabase(), request),
    logEvent: writeEventToStandardError,
  };
}
