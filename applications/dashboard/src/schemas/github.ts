import { z } from "zod";

import { tokenFieldSchema } from "@/schemas/connect";
import type { ProjectMatch } from "@/schemas/connect";
import type { VercelContext } from "@/schemas/vercel";

export const GITHUB_ORIGIN = "https://github.com/";
export const ORGANIZATION_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i;
const STATE_PATTERN = /^[a-f0-9]{64}$/;
const CODE_PATTERN = /^[A-Za-z0-9_-]{10,100}$/;

export class GithubRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GithubRequestError";
  }
}

export const githubStateSchema = z.discriminatedUnion("step", [
  z.object({ step: z.literal("idle"), error: z.string().nullable() }),
  z.object({
    step: z.literal("redirect"),
    state: z.string(),
    actionUrl: z.string().startsWith(GITHUB_ORIGIN),
    manifest: z.string(),
  }),
  z.object({ step: z.literal("done"), installUrl: z.string().startsWith(GITHUB_ORIGIN) }),
  z.object({ step: z.literal("spent"), message: z.string() }),
]);

export const startInputSchema = z
  .object({
    account: z.enum(["personal", "organization"], "Choose an account type."),
    organization: z.string().trim().default(""),
  })
  .refine(
    (input) => input.account === "personal" || ORGANIZATION_PATTERN.test(input.organization),
    {
      message: "Enter the organization name as it appears in its GitHub address.",
      path: ["organization"],
    },
  );

export const finishInputSchema = z.object({
  code: z.string().regex(CODE_PATTERN, "That GitHub code is not valid. Start again."),
  state: z.string().regex(STATE_PATTERN, "That form was not understood. Start again."),
  token: tokenFieldSchema,
});

export const returnQuerySchema = z.object({
  code: z.string().regex(CODE_PATTERN),
  state: z.string().regex(STATE_PATTERN),
});

export const manifestConversionSchema = z
  .object({
    id: z.number().int().positive(),
    pem: z.string().min(1),
    webhook_secret: z.string().min(1),
    html_url: z.string().startsWith(GITHUB_ORIGIN),
  })
  .transform((answer) => ({
    appId: answer.id,
    privateKey: answer.pem,
    webhookSecret: answer.webhook_secret,
    htmlUrl: answer.html_url,
  }));

export type GithubState = z.output<typeof githubStateSchema>;

export type StartInput = z.output<typeof startInputSchema>;

export type GithubAppCredentials = z.output<typeof manifestConversionSchema>;

export type GithubManifest = {
  url: string;
  redirect_url: string;
  public: false;
  hook_attributes: { url: string; active: true };
  default_permissions: { contents: "write"; pull_requests: "write" };
  default_events: ["pull_request"];
};

export type ManifestReturn =
  | { kind: "start" }
  | { kind: "mismatch" }
  | { kind: "exchange"; code: string; state: string };

export type ReturnQuery = Readonly<Record<string, string | string[] | undefined>>;

export type ExchangeManifestRequest = {
  code: string;
  fetchFunction: (input: string, init: RequestInit) => Promise<Response>;
  timeoutInMilliseconds: number;
};

export type StartCollaborators = {
  source: Readonly<Record<string, string | undefined>>;
  generateState: () => string;
};

export type FinishCollaborators = {
  source: Readonly<Record<string, string | undefined>>;
  stateCookie: string | undefined;
  fetchFunction: ExchangeManifestRequest["fetchFunction"];
};

export type SetUpRequest = {
  context: VercelContext;
  code: string;
  projectId: string;
  collaborators: FinishCollaborators;
};

export type StateCookieOptions = {
  readonly httpOnly: boolean;
  readonly secure: boolean;
  readonly sameSite: "lax";
  readonly path: string;
  readonly maxAge: number;
};

export type CookieStore = {
  set: (name: string, value: string, options: StateCookieOptions) => void;
  delete: (target: { name: string; path: string }) => void;
};

export type ProjectLookup =
  | { kind: "found"; match: ProjectMatch }
  | { kind: "failed"; message: string };

export type CredentialsExchange =
  | { kind: "exchanged"; credentials: GithubAppCredentials }
  | { kind: "failed"; message: string };
