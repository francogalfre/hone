import { createNightlyRouteCollaborators, handleNightlyRequest } from "@/controllers/nightly";

export function GET(request: Request): Promise<Response> {
  return handleNightlyRequest(request, createNightlyRouteCollaborators());
}
