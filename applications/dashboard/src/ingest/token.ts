import { areSecretsEqual } from "@/access/compare";
import { BEARER_HEADER_PATTERN } from "@/ingest/limits";

export function isTokenValid(authorizationHeader: string | null, expectedToken: string): boolean {
  if (authorizationHeader === null) {
    return false;
  }

  const match = BEARER_HEADER_PATTERN.exec(authorizationHeader);
  const givenToken = match?.[1];

  if (givenToken === undefined) {
    return false;
  }

  return areSecretsEqual(givenToken, expectedToken);
}
