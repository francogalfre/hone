import { GITHUB_PATH, GITHUB_WEBHOOK_PATH } from "@/lib/site";
import { GITHUB_ORIGIN } from "@/schemas/github";
import type { GithubManifest, StartInput } from "@/schemas/github";

export function buildManifest(honeUrl: string): GithubManifest {
  return {
    url: honeUrl,
    redirect_url: `${honeUrl}${GITHUB_PATH}`,
    public: false,
    hook_attributes: { url: `${honeUrl}${GITHUB_WEBHOOK_PATH}`, active: true },
    default_permissions: { contents: "write", pull_requests: "write" },
    default_events: ["pull_request"],
  };
}

export function buildCreateAppUrl(input: StartInput, state: string): string {
  const query = new URLSearchParams({ state }).toString();

  if (input.account === "personal") {
    return `${GITHUB_ORIGIN}settings/apps/new?${query}`;
  }

  const organization = encodeURIComponent(input.organization);

  return `${GITHUB_ORIGIN}organizations/${organization}/settings/apps/new?${query}`;
}
