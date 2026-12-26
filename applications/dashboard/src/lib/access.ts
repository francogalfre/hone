import { NextResponse } from "next/server";

import { PASSWORD_MINIMUM_LENGTH } from "@/schemas/environment";
import type { AccessDecision, AccessRequest } from "@/schemas/access";
import { areSecretsEqual } from "@/utils/compare";

const OPEN_PATHS: ReadonlySet<string> = new Set([
  "/api/ingest",
  "/api/github",
  "/api/health",
  "/api/nightly",
  "/.well-known/workflow/v1/flow",
  "/favicon.ico",
]);
const OPEN_ASSET_PREFIX = "/_next/static/";
const FORBIDDEN_ASSET_FRAGMENTS: readonly string[] = ["%", ".."];
const BASIC_HEADER_PATTERN = /^basic +(\S+)$/i;
const USER_PASSWORD_SEPARATOR = ":";
const BASIC_CHALLENGE = 'Basic realm="Hone", charset="UTF-8"';
const UNAUTHORIZED_MESSAGE = "Authentication required. Use the password set in HONE_PASSWORD.";
const UNAVAILABLE_MESSAGE =
  "Hone is locked. Set HONE_PASSWORD (at least 12 characters) in the environment variables of your Vercel project and redeploy.";
const NO_STORE = "no-store";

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

function isOpenPath(pathname: string): boolean {
  if (OPEN_PATHS.has(pathname)) {
    return true;
  }

  return isStaticAssetPath(pathname);
}

function isStaticAssetPath(pathname: string): boolean {
  if (!pathname.startsWith(OPEN_ASSET_PREFIX)) {
    return false;
  }

  return !FORBIDDEN_ASSET_FRAGMENTS.some((fragment) => pathname.includes(fragment));
}

function readPasswordFromHeader(authorizationHeader: string | null): string | null {
  if (authorizationHeader === null) {
    return null;
  }

  const match = BASIC_HEADER_PATTERN.exec(authorizationHeader);

  if (match === null || match[1] === undefined) {
    return null;
  }

  const decoded = Buffer.from(match[1], "base64").toString("utf8");
  const separatorIndex = decoded.indexOf(USER_PASSWORD_SEPARATOR);

  if (separatorIndex === -1) {
    return null;
  }

  return decoded.slice(separatorIndex + 1);
}

export function respondToDecision(decision: AccessDecision): NextResponse {
  if (decision === "allowed") {
    return NextResponse.next();
  }

  if (decision === "unauthorized") {
    return new NextResponse(UNAUTHORIZED_MESSAGE, {
      status: 401,
      headers: { "WWW-Authenticate": BASIC_CHALLENGE, "Cache-Control": NO_STORE },
    });
  }

  return new NextResponse(UNAVAILABLE_MESSAGE, {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": NO_STORE },
  });
}
