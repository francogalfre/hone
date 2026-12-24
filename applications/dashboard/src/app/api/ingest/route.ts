import { createIngestCollaborators, handleIngest } from "@/controllers/ingest";

export function POST(request: Request): Promise<Response> {
  return handleIngest(request, createIngestCollaborators());
}
