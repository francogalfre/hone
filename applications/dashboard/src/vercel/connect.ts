import { VercelRequestError } from "@/vercel/errors";
import { HONE_TOKEN_VARIABLE, HONE_URL_VARIABLE, VARIABLE_TARGETS } from "@/vercel/names";
import { PARTIAL_FAILURE_MESSAGE } from "@/vercel/messages";
import { requestVercel } from "@/vercel/request";
import { variablesAnswerSchema } from "@/vercel/schema";
import type { ConnectProjectRequest } from "@/vercel/schema";

export async function connectProject(request: ConnectProjectRequest): Promise<void> {
  const answer = await requestVercel(
    request.context,
    buildVariablesPath(request),
    { method: "POST", body: JSON.stringify(buildVariables(request)) },
    variablesAnswerSchema,
  );

  if (answer.failed.length > 0) {
    throw new VercelRequestError(PARTIAL_FAILURE_MESSAGE);
  }
}

function buildVariablesPath(request: ConnectProjectRequest): string {
  const query = new URLSearchParams({ upsert: "true" });

  if (request.teamId !== null) {
    query.set("teamId", request.teamId);
  }

  return `/v10/projects/${encodeURIComponent(request.projectId)}/env?${query.toString()}`;
}

function buildVariables(request: ConnectProjectRequest): Record<string, string | string[]>[] {
  return [
    { key: HONE_URL_VARIABLE, value: request.honeUrl, type: "plain", target: VARIABLE_TARGETS },
    {
      key: HONE_TOKEN_VARIABLE,
      value: request.honeToken,
      type: "sensitive",
      target: VARIABLE_TARGETS,
    },
  ];
}
