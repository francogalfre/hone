import { createIngestCollaborators } from "@/ingest/collaborators";
import { handleIngest } from "@/ingest/handle";

export function POST(request: Request): Promise<Response> {
  return handleIngest(request, createIngestCollaborators());
}
