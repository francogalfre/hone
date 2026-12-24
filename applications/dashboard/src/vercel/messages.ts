export const TOKEN_REJECTED_MESSAGE =
  "Vercel rejected the token. It may be wrong or expired. Create a new one at https://vercel.com/account/tokens.";
export const TOKEN_FORBIDDEN_MESSAGE =
  "Vercel refused the token. It is wrong, expired or has no permission for this team. Create one at https://vercel.com/account/tokens whose scope includes the team that owns your agent.";
export const RATE_LIMITED_MESSAGE = "Vercel is limiting requests. Wait a minute and try again.";
export const TIMEOUT_MESSAGE =
  "Vercel did not answer in time. Check your connection and try again.";
export const NETWORK_MESSAGE = "Could not reach Vercel. Check your connection and try again.";
export const INVALID_ANSWER_MESSAGE =
  "Vercel answered in a format Hone does not understand. Try again, and open an issue if it keeps happening.";
export const PARTIAL_FAILURE_MESSAGE =
  "Vercel could not save every variable. Check that the token can edit this project and try again.";

export function describeUnexpectedStatus(status: number): string {
  return `Vercel answered with status ${status}. Try again in a moment.`;
}
