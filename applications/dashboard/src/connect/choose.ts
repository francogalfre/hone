import { NO_PROJECTS_MESSAGE } from "@/connect/messages";
import { failStep } from "@/connect/failure";
import { INITIAL_CONNECT_STATE } from "@/connect/initial";
import { listProjectGroups } from "@/connect/projects";
import type { ConnectState } from "@/connect/schema";
import type { VercelContext } from "@/vercel/schema";

export async function chooseProject(context: VercelContext): Promise<ConnectState> {
  const groups = await listProjectGroups(context);

  if (groups.length === 0) {
    return failStep(INITIAL_CONNECT_STATE, NO_PROJECTS_MESSAGE);
  }

  return { step: "project", token: context.token, groups, error: null };
}
