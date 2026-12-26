import type { FinishCollaborators } from "@/schemas/github";

import { jsonResponse } from "@/../tests/support/vercel";
import type { RecordedCall } from "@/../tests/support/vercel";

export const STATE = "a".repeat(64);
export const CODE = "abcdef0123456789abcd";
export const PRIVATE_KEY =
  "-----BEGIN RSA PRIVATE KEY-----\nPEM-THAT-MUST-NEVER-LEAK\n-----END RSA PRIVATE KEY-----";
export const WEBHOOK_SECRET = "webhook-secret-that-must-never-leak";
export const SOURCE = {
  VERCEL_PROJECT_PRODUCTION_URL: "hone.example.com",
  VERCEL_PROJECT_ID: "prj_hone",
};

export const TEAMS_ANSWER = (): Response =>
  jsonResponse({ teams: [{ id: "team_1", slug: "acme", name: "Acme" }] });
export const PROJECT_ANSWER = (): Response =>
  jsonResponse({ id: "prj_hone", name: "hone", accountId: "acct_1" });
export const NOT_IN_SCOPE_ANSWER = (): Response => jsonResponse({}, 404);
export const WRITTEN_ANSWER = (): Response => jsonResponse({ created: {}, failed: [] });
export const CONVERSION_ANSWER = (): Response =>
  jsonResponse(
    {
      id: 4242,
      slug: "hone-test",
      html_url: "https://github.com/apps/hone-test",
      pem: PRIVATE_KEY,
      webhook_secret: WEBHOOK_SECRET,
      client_secret: "client-secret",
    },
    201,
  );

export type FakeSetup = { collaborators: FinishCollaborators; calls: RecordedCall[] };

export function createFakeSetup(vercelAnswers: Response[], githubAnswers: Response[]): FakeSetup {
  const calls: RecordedCall[] = [];
  const vercel = [...vercelAnswers];
  const github = [...githubAnswers];

  const fetchFunction = async (url: string, init: RequestInit): Promise<Response> => {
    calls.push({ url, init });
    const queue = new URL(url).host === "api.github.com" ? github : vercel;
    const next = queue.shift();

    if (next === undefined) {
      throw new Error("The fake received more requests than answers.");
    }

    return next;
  };

  return { collaborators: { source: SOURCE, stateCookie: STATE, fetchFunction }, calls };
}

export function buildForm(fields: Record<string, string>): FormData {
  const formData = new FormData();

  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }

  return formData;
}
