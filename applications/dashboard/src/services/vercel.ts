import type { z } from "zod";

import {
  projectSchema,
  projectsAnswerSchema,
  teamsAnswerSchema,
  variablesAnswerSchema,
  VercelRequestError,
} from "@/schemas/vercel";
import type {
  ConnectProjectRequest,
  VercelContext,
  VercelProject,
  VercelTeam,
  WriteVariablesRequest,
} from "@/schemas/vercel";

const VERCEL_API_ORIGIN = "https://api.vercel.com";
const PAGE_SIZE = 100;
const MAXIMUM_PROJECT_PAGES = 10;
const TIMEOUT_ERROR_NAME = "TimeoutError";
const HONE_URL_VARIABLE = "HONE_URL";
const HONE_TOKEN_VARIABLE = "HONE_TOKEN";
const NOT_IN_SCOPE_STATUSES: ReadonlySet<number> = new Set([403, 404]);
const VARIABLE_TARGETS = ["production", "preview"];

const TOKEN_REJECTED_MESSAGE =
  "Vercel rejected the token. It may be wrong or expired. Create a new one at https://vercel.com/account/tokens.";
const TOKEN_FORBIDDEN_MESSAGE =
  "Vercel refused the token. It is wrong, expired or has no permission for this team. Create one at https://vercel.com/account/tokens whose scope includes the team that owns your agent.";
const RATE_LIMITED_MESSAGE = "Vercel is limiting requests. Wait a minute and try again.";
const TIMEOUT_MESSAGE = "Vercel did not answer in time. Check your connection and try again.";
const NETWORK_MESSAGE = "Could not reach Vercel. Check your connection and try again.";
const INVALID_ANSWER_MESSAGE =
  "Vercel answered in a format Hone does not understand. Try again, and open an issue if it keeps happening.";
const PARTIAL_FAILURE_MESSAGE =
  "Vercel could not save every variable. Check that the token can edit this project and try again.";

export async function listTeams(context: VercelContext): Promise<VercelTeam[]> {
  const answer = await requestVercel(
    context,
    `/v2/teams?limit=${PAGE_SIZE}`,
    { method: "GET" },
    teamsAnswerSchema,
  );

  return answer.teams;
}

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

export async function findOwnProject(
  context: VercelContext,
  projectId: string,
  teamId: string | null,
): Promise<VercelProject | null> {
  const query = teamId === null ? "" : `?${new URLSearchParams({ teamId }).toString()}`;
  const path = `/v9/projects/${encodeURIComponent(projectId)}${query}`;

  try {
    return await requestVercel(context, path, { method: "GET" }, projectSchema);
  } catch (error) {
    if (error instanceof VercelRequestError && NOT_IN_SCOPE_STATUSES.has(error.status ?? 0)) {
      return null;
    }

    throw error;
  }
}

export async function connectProject(request: ConnectProjectRequest): Promise<void> {
  await writeVariables({
    context: request.context,
    projectId: request.projectId,
    teamId: request.teamId,
    variables: [
      { key: HONE_URL_VARIABLE, value: request.honeUrl, type: "plain" },
      { key: HONE_TOKEN_VARIABLE, value: request.honeToken, type: "sensitive" },
    ],
  });
}

export async function writeVariables(request: WriteVariablesRequest): Promise<void> {
  const variables = request.variables.map((variable) => ({
    ...variable,
    target: VARIABLE_TARGETS,
  }));
  const answer = await requestVercel(
    request.context,
    buildVariablesPath(request),
    { method: "POST", body: JSON.stringify(variables) },
    variablesAnswerSchema,
  );

  if (answer.failed.length > 0) {
    throw new VercelRequestError(PARTIAL_FAILURE_MESSAGE);
  }
}

function buildVariablesPath(request: WriteVariablesRequest): string {
  const query = new URLSearchParams({ upsert: "true" });

  if (request.teamId !== null) {
    query.set("teamId", request.teamId);
  }

  return `/v10/projects/${encodeURIComponent(request.projectId)}/env?${query.toString()}`;
}

async function requestVercel<Schema extends z.ZodType>(
  context: VercelContext,
  path: string,
  init: RequestInit,
  schema: Schema,
): Promise<z.output<Schema>> {
  const response = await sendRequest(context, path, init);

  if (!response.ok) {
    throw new VercelRequestError(describeFailedStatus(response.status), response.status);
  }

  return readAnswer(response, schema);
}

async function sendRequest(
  context: VercelContext,
  path: string,
  init: RequestInit,
): Promise<Response> {
  try {
    return await context.fetchFunction(`${VERCEL_API_ORIGIN}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${context.token}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(context.timeoutInMilliseconds),
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === TIMEOUT_ERROR_NAME;

    throw new VercelRequestError(isTimeout ? TIMEOUT_MESSAGE : NETWORK_MESSAGE);
  }
}

async function readAnswer<Schema extends z.ZodType>(
  response: Response,
  schema: Schema,
): Promise<z.output<Schema>> {
  const parsed = schema.safeParse(await readJson(response));

  if (!parsed.success) {
    throw new VercelRequestError(INVALID_ANSWER_MESSAGE);
  }

  return parsed.data;
}

async function readJson(response: Response): Promise<ReturnType<typeof JSON.parse>> {
  try {
    return await response.json();
  } catch {
    throw new VercelRequestError(INVALID_ANSWER_MESSAGE);
  }
}

function describeFailedStatus(status: number): string {
  if (status === 401) {
    return TOKEN_REJECTED_MESSAGE;
  }

  if (status === 403) {
    return TOKEN_FORBIDDEN_MESSAGE;
  }

  if (status === 429) {
    return RATE_LIMITED_MESSAGE;
  }

  return `Vercel answered with status ${status}. Try again in a moment.`;
}
