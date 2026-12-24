import { INGEST_PATH, SEND_TIMEOUT_IN_MILLISECONDS } from "@hone/sdk/register/limits";
import type { SenderDependencies } from "@hone/sdk/register/schema";

export async function postBody(body: string, dependencies: SenderDependencies): Promise<boolean> {
  const { honeEnvironment } = dependencies;

  try {
    const response = await dependencies.fetch(new URL(INGEST_PATH, honeEnvironment.HONE_URL).href, {
      method: "POST",
      headers: {
        authorization: `Bearer ${honeEnvironment.HONE_TOKEN}`,
        "content-type": "application/json",
      },
      body,
      signal: AbortSignal.timeout(SEND_TIMEOUT_IN_MILLISECONDS),
    });

    await response.body?.cancel();

    return response.ok;
  } catch {
    return false;
  }
}
