import {
  MISSING_ADDRESS_MESSAGE,
  MISSING_TOKEN_MESSAGE,
  UNKNOWN_PROJECT_MESSAGE,
} from "@/connect/messages";
import { failStep } from "@/connect/failure";
import { readHoneToken, readHoneUrl } from "@/connect/read";
import type {
  ConnectState,
  ProjectGroup,
  ProjectMatch,
  SaveConnectionRequest,
} from "@/connect/schema";
import { connectProject } from "@/vercel/connect";

export async function saveConnection(request: SaveConnectionRequest): Promise<ConnectState> {
  const honeUrl = readHoneUrl(request.source);
  const honeToken = readHoneToken(request.source);
  const match = findProject(request.previous.groups, request.projectId);

  if (honeUrl === null) {
    return failStep(request.previous, MISSING_ADDRESS_MESSAGE);
  }

  if (honeToken === null) {
    return failStep(request.previous, MISSING_TOKEN_MESSAGE);
  }

  if (match === null) {
    return failStep(request.previous, UNKNOWN_PROJECT_MESSAGE);
  }

  await connectProject({
    context: request.context,
    projectId: match.project.id,
    teamId: match.teamId,
    honeUrl,
    honeToken,
  });

  return { step: "done", projectName: match.project.name };
}

function findProject(groups: ProjectGroup[], projectId: string): ProjectMatch | null {
  for (const group of groups) {
    const project = group.projects.find((candidate) => candidate.id === projectId);

    if (project !== undefined) {
      return { teamId: group.teamId, project };
    }
  }

  return null;
}
