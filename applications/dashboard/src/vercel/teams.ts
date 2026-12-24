import { PAGE_SIZE } from "@/vercel/limits";
import { requestVercel } from "@/vercel/request";
import { teamsAnswerSchema } from "@/vercel/schema";
import type { VercelContext, VercelTeam } from "@/vercel/schema";

export async function listTeams(context: VercelContext): Promise<VercelTeam[]> {
  const answer = await requestVercel(
    context,
    `/v2/teams?limit=${PAGE_SIZE}`,
    { method: "GET" },
    teamsAnswerSchema,
  );

  return answer.teams;
}
