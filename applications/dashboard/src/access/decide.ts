import { areSecretsEqual } from "@/access/compare";
import { readPasswordFromHeader } from "@/access/credentials";
import { isOpenPath } from "@/access/open";
import type { AccessDecision, AccessRequest } from "@/access/schema";
import { PASSWORD_MINIMUM_LENGTH } from "@/environment/limits";

export function decideAccess(request: AccessRequest): AccessDecision {
  if (isOpenPath(request.pathname)) {
    return "allowed";
  }

  if (request.password === undefined || request.password.length < PASSWORD_MINIMUM_LENGTH) {
    return "unavailable";
  }

  const givenPassword = readPasswordFromHeader(request.authorizationHeader);

  if (givenPassword === null || !areSecretsEqual(givenPassword, request.password)) {
    return "unauthorized";
  }

  return "allowed";
}
