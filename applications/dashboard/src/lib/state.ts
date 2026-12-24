import { randomBytes } from "node:crypto";

import { GITHUB_PATH } from "@/lib/site";
import type { CookieStore, GithubState } from "@/schemas/github";
import { areSecretsEqual } from "@/utils/compare";

export const STATE_COOKIE_NAME = "hone_github_state";
export const STATE_COOKIE_LIFETIME_IN_SECONDS = 3_600;
export const STATE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: GITHUB_PATH,
  maxAge: STATE_COOKIE_LIFETIME_IN_SECONDS,
} as const;
const STATE_SIZE_IN_BYTES = 32;

export function generateState(): string {
  return randomBytes(STATE_SIZE_IN_BYTES).toString("hex");
}

export function isStateConfirmed(given: string, stored: string | undefined): boolean {
  return stored !== undefined && areSecretsEqual(given, stored);
}

export function syncStateCookie(store: CookieStore, state: GithubState): void {
  if (state.step === "redirect") {
    store.set(STATE_COOKIE_NAME, state.state, STATE_COOKIE_OPTIONS);
  }

  if (state.step === "done" || state.step === "spent") {
    store.delete({ name: STATE_COOKIE_NAME, path: STATE_COOKIE_OPTIONS.path });
  }
}

export function isServedFromProduction(requestHost: string | null, honeUrl: string): boolean {
  return requestHost !== null && requestHost.toLowerCase() === new URL(honeUrl).host;
}
