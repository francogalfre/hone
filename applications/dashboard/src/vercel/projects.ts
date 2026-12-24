import { MAXIMUM_PROJECT_PAGES, PAGE_SIZE } from "@/vercel/limits";
import { requestVercel } from "@/vercel/request";
import { projectsAnswerSchema } from "@/vercel/schema";
import type { VercelContext, VercelProject } from "@/vercel/schema";

export async function listProjects(
  context: VercelContext,
  teamId: string | null,
): Promise<VercelProject[]> {
  return collectPages(context, teamId, null, MAXIMUM_PROJECT_PAGES);
}

async function collectPages(
  context: VercelContext,
  teamId: string | null,
  continuation: string | null,
  pagesLeft: number,
): Promise<VercelProject[]> {
  if (pagesLeft === 0) {
    return [];
  }

  const path = buildProjectsPath(teamId, continuation);
  const answer = await requestVercel(context, path, { method: "GET" }, projectsAnswerSchema);

  if (answer.next === null) {
    return answer.projects;
  }

  const remaining = await collectPages(context, teamId, answer.next, pagesLeft - 1);

  return [...answer.projects, ...remaining];
}

function buildProjectsPath(teamId: string | null, continuation: string | null): string {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE) });

  if (teamId !== null) {
    query.set("teamId", teamId);
  }

  if (continuation !== null) {
    query.set("from", continuation);
  }

  return `/v10/projects?${query.toString()}`;
}
