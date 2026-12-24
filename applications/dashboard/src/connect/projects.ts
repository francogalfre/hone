import { PERSONAL_ACCOUNT_LABEL } from "@/connect/limits";
import type { ProjectGroup, ProjectScope } from "@/connect/schema";
import { listProjects } from "@/vercel/projects";
import type { VercelContext, VercelTeam } from "@/vercel/schema";
import { listTeams } from "@/vercel/teams";

export async function listProjectGroups(context: VercelContext): Promise<ProjectGroup[]> {
  const teams = await listTeams(context);
  const scopes = listScopes(teams);
  const settled = await Promise.allSettled(
    scopes.map((scope) => listProjects(context, scope.teamId)),
  );

  return keepReachableGroups(scopes, settled);
}

function listScopes(teams: VercelTeam[]): ProjectScope[] {
  if (teams.length === 0) {
    return [{ teamId: null, label: PERSONAL_ACCOUNT_LABEL }];
  }

  return teams.map((team) => ({ teamId: team.id, label: team.name }));
}

function keepReachableGroups(
  scopes: ProjectScope[],
  settled: PromiseSettledResult<ProjectGroup["projects"]>[],
): ProjectGroup[] {
  const groups: ProjectGroup[] = [];

  settled.forEach((outcome, index) => {
    const scope = scopes[index];

    if (scope !== undefined && outcome.status === "fulfilled" && outcome.value.length > 0) {
      groups.push({ ...scope, projects: outcome.value });
    }
  });

  if (groups.length > 0) {
    return groups;
  }

  for (const outcome of settled) {
    if (outcome.status === "rejected") {
      throw outcome.reason;
    }
  }

  return groups;
}
