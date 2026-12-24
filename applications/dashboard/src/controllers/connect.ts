import { readHoneToken, readHoneUrl } from "@/lib/environment";
import { connectStateSchema, projectStateSchema, stepInputSchema } from "@/schemas/connect";
import type {
  ConnectState,
  ProjectGroup,
  ProjectMatch,
  ProjectScope,
  SaveConnectionRequest,
  StepInput,
} from "@/schemas/connect";
import { VercelRequestError } from "@/schemas/vercel";
import type { VercelContext, VercelTeam } from "@/schemas/vercel";
import { connectProject, listProjects, listTeams } from "@/services/vercel";

export const MISSING_ADDRESS_MESSAGE =
  "Hone does not know its own address, so it cannot tell your agent where to send traces. VERCEL_PROJECT_PRODUCTION_URL is missing or not a plain host. Vercel sets it on every deployment; when running locally, set it by hand.";

const MISSING_TOKEN_MESSAGE =
  "HONE_INGEST_TOKEN is missing or shorter than 32 characters in this deployment. Set it in your Vercel project and redeploy.";
const INVALID_FORM_MESSAGE = "That form was not understood. Reload the page and try again.";
const UNKNOWN_PROJECT_MESSAGE = "Choose a project from the list.";
const NO_PROJECTS_MESSAGE =
  "This token sees no projects. Create a token whose scope includes the team that owns your agent.";
const PERSONAL_ACCOUNT_LABEL = "Personal account";
const VERCEL_TIMEOUT_IN_MILLISECONDS = 10_000;

export async function advanceConnection(
  previous: ConnectState,
  formData: FormData,
): Promise<ConnectState> {
  const state = connectStateSchema.safeParse(previous);
  const input = stepInputSchema.safeParse(Object.fromEntries(formData));

  if (!state.success) {
    return failStep({ step: "token", error: null }, INVALID_FORM_MESSAGE);
  }

  if (!input.success) {
    return failStep(state.data, input.error.issues[0]?.message ?? INVALID_FORM_MESSAGE);
  }

  try {
    return await runStep(input.data, state.data);
  } catch (error) {
    if (error instanceof VercelRequestError) {
      return failStep(state.data, error.message);
    }

    throw error;
  }
}

async function runStep(input: StepInput, previous: ConnectState): Promise<ConnectState> {
  const context: VercelContext = {
    token: input.token,
    fetchFunction: fetch,
    timeoutInMilliseconds: VERCEL_TIMEOUT_IN_MILLISECONDS,
  };

  if (input.step === "token") {
    return chooseProject(context);
  }

  const project = projectStateSchema.safeParse(previous);

  if (!project.success) {
    return failStep(previous, INVALID_FORM_MESSAGE);
  }

  return saveConnection({
    context,
    previous: project.data,
    projectId: input.projectId,
    source: process.env,
  });
}

async function chooseProject(context: VercelContext): Promise<ConnectState> {
  const groups = await listProjectGroups(context);

  if (groups.length === 0) {
    return { step: "token", error: NO_PROJECTS_MESSAGE };
  }

  return { step: "project", token: context.token, groups, error: null };
}

async function saveConnection(request: SaveConnectionRequest): Promise<ConnectState> {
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

function failStep(previous: ConnectState, message: string): ConnectState {
  const project = projectStateSchema.safeParse(previous);

  if (project.success) {
    return { ...project.data, error: message };
  }

  return { step: "token", error: message };
}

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
