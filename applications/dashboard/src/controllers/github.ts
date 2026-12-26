import { MISSING_ADDRESS_MESSAGE } from "@/controllers/connect";
import { buildCreateAppUrl, buildManifest } from "@/lib/github";
import { isStateConfirmed } from "@/lib/state";
import { hasGithubCredentials, readHoneUrl, readOwnProjectId } from "@/lib/environment";
import {
  finishInputSchema,
  GithubRequestError,
  githubStateSchema,
  returnQuerySchema,
  startInputSchema,
} from "@/schemas/github";
import type {
  CredentialsExchange,
  FinishCollaborators,
  GithubAppCredentials,
  GithubState,
  ManifestReturn,
  ProjectLookup,
  ReturnQuery,
  SetUpRequest,
  StartCollaborators,
} from "@/schemas/github";
import type { ProjectMatch } from "@/schemas/connect";
import { VercelRequestError } from "@/schemas/vercel";
import type { VercelContext, VercelTeam } from "@/schemas/vercel";
import { exchangeManifestCode } from "@/services/github";
import { findOwnProject, listTeams, writeVariables } from "@/services/vercel";

const INVALID_FORM_MESSAGE = "That form was not understood. Reload the page and try again.";
const ALREADY_CREATED_MESSAGE = "A GitHub App is already set up for this Hone.";
const STATE_MISMATCH_MESSAGE =
  "This page was not opened from the button on Hone, so it was refused. Start again.";
const MISSING_PROJECT_MESSAGE =
  "VERCEL_PROJECT_ID is missing. Vercel sets it on every deployment; when running locally, set it by hand.";
const PROJECT_UNREACHABLE_MESSAGE =
  "This token cannot reach the Vercel project that runs Hone. Create a token whose scope includes its team.";
const RESTART_ADVICE =
  "Open github.com/settings/apps (or your organization's), delete the app Hone just created if it is there, and start again.";
const VERCEL_TIMEOUT_IN_MILLISECONDS = 10_000;
const GITHUB_TIMEOUT_IN_MILLISECONDS = 15_000;
const APP_ID_VARIABLE = "GITHUB_APP_ID";
const PRIVATE_KEY_VARIABLE = "GITHUB_APP_PRIVATE_KEY";
const WEBHOOK_SECRET_VARIABLE = "GITHUB_WEBHOOK_SECRET";
const INSTALLATIONS_PATH = "/installations/new";

export async function startManifestFlow(
  previous: GithubState,
  formData: FormData,
  collaborators: StartCollaborators,
): Promise<GithubState> {
  const input = startInputSchema.safeParse(Object.fromEntries(formData));
  const honeUrl = readHoneUrl(collaborators.source);

  if (!githubStateSchema.safeParse(previous).success) {
    return failIdle(INVALID_FORM_MESSAGE);
  }

  if (!input.success) {
    return failIdle(input.error.issues[0]?.message ?? INVALID_FORM_MESSAGE);
  }

  if (hasGithubCredentials(collaborators.source)) {
    return failIdle(ALREADY_CREATED_MESSAGE);
  }

  if (honeUrl === null) {
    return failIdle(MISSING_ADDRESS_MESSAGE);
  }

  const state = collaborators.generateState();

  return {
    step: "redirect",
    state,
    actionUrl: buildCreateAppUrl(input.data, state),
    manifest: JSON.stringify(buildManifest(honeUrl)),
  };
}

export function readManifestReturn(
  query: ReturnQuery,
  stateCookie: string | undefined,
): ManifestReturn {
  if (query.code === undefined && query.state === undefined) {
    return { kind: "start" };
  }

  const parsed = returnQuerySchema.safeParse(query);

  if (!parsed.success || !isStateConfirmed(parsed.data.state, stateCookie)) {
    return { kind: "mismatch" };
  }

  return { kind: "exchange", code: parsed.data.code, state: parsed.data.state };
}

export async function finishManifestFlow(
  previous: GithubState,
  formData: FormData,
  collaborators: FinishCollaborators,
): Promise<GithubState> {
  const input = finishInputSchema.safeParse(Object.fromEntries(formData));
  const projectId = readOwnProjectId(collaborators.source);

  if (!githubStateSchema.safeParse(previous).success) {
    return failIdle(INVALID_FORM_MESSAGE);
  }

  if (!input.success) {
    return failIdle(input.error.issues[0]?.message ?? INVALID_FORM_MESSAGE);
  }

  if (!isStateConfirmed(input.data.state, collaborators.stateCookie)) {
    return failIdle(STATE_MISMATCH_MESSAGE);
  }

  if (hasGithubCredentials(collaborators.source)) {
    return failIdle(ALREADY_CREATED_MESSAGE);
  }

  if (projectId === null) {
    return failIdle(MISSING_PROJECT_MESSAGE);
  }

  const context: VercelContext = {
    token: input.data.token,
    fetchFunction: collaborators.fetchFunction,
    timeoutInMilliseconds: VERCEL_TIMEOUT_IN_MILLISECONDS,
  };

  return setUpApp({ context, code: input.data.code, projectId, collaborators });
}

async function setUpApp(request: SetUpRequest): Promise<GithubState> {
  const lookup = await locateOwnProject(request.context, request.projectId);

  if (lookup.kind === "failed") {
    return failIdle(lookup.message);
  }

  const exchange = await exchangeCode(request.code, request.collaborators);

  if (exchange.kind === "failed") {
    return { step: "spent", message: `${exchange.message} ${RESTART_ADVICE}` };
  }

  return storeCredentials(request.context, lookup.match, exchange.credentials);
}

async function locateOwnProject(context: VercelContext, projectId: string): Promise<ProjectLookup> {
  try {
    const personal = await findOwnProject(context, projectId, null);

    if (personal !== null) {
      return { kind: "found", match: { teamId: null, project: personal } };
    }

    const teams = await listTeams(context);

    return await searchTeams(context, projectId, teams);
  } catch (error) {
    if (error instanceof VercelRequestError) {
      return { kind: "failed", message: error.message };
    }

    throw error;
  }
}

async function searchTeams(
  context: VercelContext,
  projectId: string,
  teams: VercelTeam[],
): Promise<ProjectLookup> {
  const [team, ...otherTeams] = teams;

  if (team === undefined) {
    return { kind: "failed", message: PROJECT_UNREACHABLE_MESSAGE };
  }

  const project = await findOwnProject(context, projectId, team.id);

  if (project === null) {
    return searchTeams(context, projectId, otherTeams);
  }

  return { kind: "found", match: { teamId: team.id, project } };
}

async function exchangeCode(
  code: string,
  collaborators: FinishCollaborators,
): Promise<CredentialsExchange> {
  try {
    const credentials = await exchangeManifestCode({
      code,
      fetchFunction: collaborators.fetchFunction,
      timeoutInMilliseconds: GITHUB_TIMEOUT_IN_MILLISECONDS,
    });

    return { kind: "exchanged", credentials };
  } catch (error) {
    if (error instanceof GithubRequestError) {
      return { kind: "failed", message: error.message };
    }

    throw error;
  }
}

async function storeCredentials(
  context: VercelContext,
  match: ProjectMatch,
  credentials: GithubAppCredentials,
): Promise<GithubState> {
  try {
    await writeVariables({
      context,
      projectId: match.project.id,
      teamId: match.teamId,
      variables: [
        { key: APP_ID_VARIABLE, value: String(credentials.appId), type: "sensitive" },
        { key: PRIVATE_KEY_VARIABLE, value: credentials.privateKey, type: "sensitive" },
        { key: WEBHOOK_SECRET_VARIABLE, value: credentials.webhookSecret, type: "sensitive" },
      ],
    });
  } catch (error) {
    if (error instanceof VercelRequestError) {
      return { step: "spent", message: `${error.message} ${RESTART_ADVICE}` };
    }

    throw error;
  }

  return { step: "done", installUrl: `${credentials.htmlUrl}${INSTALLATIONS_PATH}` };
}

function failIdle(message: string): GithubState {
  return { step: "idle", error: message };
}
