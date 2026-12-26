import { createListingCollaborators } from "@/controllers/collaborators";
import { listCandidates } from "@/controllers/judging";
import type { CandidateListing } from "@/schemas/nightly";

export async function listCandidatesStep(scheduledAtIso: string): Promise<CandidateListing> {
  "use step";

  return listCandidates({ scheduledAtIso }, createListingCollaborators());
}
