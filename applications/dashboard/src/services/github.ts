import { GithubRequestError, manifestConversionSchema } from "@/schemas/github";
import type { ExchangeManifestRequest, GithubAppCredentials } from "@/schemas/github";

const GITHUB_API_ORIGIN = "https://api.github.com";
const API_VERSION = "2022-11-28";
const USER_AGENT = "hone";
const STATUS_CREATED = 201;

const REFUSED_MESSAGE =
  "GitHub refused the code. It works once and expires after one hour, so it may be used or old.";
const NETWORK_MESSAGE = "Could not reach GitHub or it did not answer in time.";
const INVALID_ANSWER_MESSAGE = "GitHub answered in a format Hone does not understand.";

export async function exchangeManifestCode(
  request: ExchangeManifestRequest,
): Promise<GithubAppCredentials> {
  const response = await sendConversion(request);

  if (response.status !== STATUS_CREATED) {
    throw new GithubRequestError(REFUSED_MESSAGE);
  }

  return parseConversion(response);
}

async function sendConversion(request: ExchangeManifestRequest): Promise<Response> {
  const path = `/app-manifests/${encodeURIComponent(request.code)}/conversions`;

  try {
    return await request.fetchFunction(`${GITHUB_API_ORIGIN}${path}`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": API_VERSION,
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(request.timeoutInMilliseconds),
    });
  } catch {
    throw new GithubRequestError(NETWORK_MESSAGE);
  }
}

async function parseConversion(response: Response): Promise<GithubAppCredentials> {
  try {
    return manifestConversionSchema.parse(await response.json());
  } catch {
    throw new GithubRequestError(INVALID_ANSWER_MESSAGE);
  }
}
