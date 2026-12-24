import { describe, expect, test } from "bun:test";

import {
  generateState,
  isServedFromProduction,
  isStateConfirmed,
  STATE_COOKIE_NAME,
  syncStateCookie,
} from "@/lib/state";
import type { CookieStore, GithubState, StateCookieOptions } from "@/schemas/github";

type Recorded = {
  sets: { name: string; value: string; options: StateCookieOptions }[];
  deletes: { name: string; path: string }[];
};

type FakeStore = { store: CookieStore; recorded: Recorded };

function createFakeStore(): FakeStore {
  const recorded: Recorded = { sets: [], deletes: [] };
  const store: CookieStore = {
    set: (name, value, options) => recorded.sets.push({ name, value, options }),
    delete: (target) => recorded.deletes.push(target),
  };

  return { store, recorded };
}

const STATE = "c".repeat(64);
const REDIRECT: GithubState = {
  step: "redirect",
  state: STATE,
  actionUrl: "https://github.com/x",
  manifest: "{}",
};

describe("syncStateCookie", () => {
  test("stores the state as an HttpOnly, Secure, Lax cookie scoped to /github for one hour", () => {
    const { store, recorded } = createFakeStore();

    syncStateCookie(store, REDIRECT);

    expect(recorded.sets).toEqual([
      {
        name: STATE_COOKIE_NAME,
        value: STATE,
        options: { httpOnly: true, secure: true, sameSite: "lax", path: "/github", maxAge: 3_600 },
      },
    ]);
    expect(recorded.deletes).toHaveLength(0);
  });

  test.each([
    ["done", { step: "done", installUrl: "https://github.com/apps/x/installations/new" }],
    ["spent", { step: "spent", message: "start again" }],
  ] as const)("deletes the cookie, on its own path, when the step is %s", (_name, state) => {
    const { store, recorded } = createFakeStore();

    syncStateCookie(store, state);

    expect(recorded.deletes).toEqual([{ name: STATE_COOKIE_NAME, path: "/github" }]);
    expect(recorded.sets).toHaveLength(0);
  });

  test("keeps the cookie when the step is idle", () => {
    const { store, recorded } = createFakeStore();

    syncStateCookie(store, { step: "idle", error: "wrong token" });

    expect(recorded.sets).toHaveLength(0);
    expect(recorded.deletes).toHaveLength(0);
  });
});

describe("state helpers", () => {
  test("generates 64 hexadecimal characters that differ every time", () => {
    expect(generateState()).toMatch(/^[a-f0-9]{64}$/);
    expect(generateState()).not.toBe(generateState());
  });

  test("confirms only an equal state", () => {
    expect(isStateConfirmed(STATE, STATE)).toBe(true);
    expect(isStateConfirmed(STATE, "d".repeat(64))).toBe(false);
    expect(isStateConfirmed(STATE, undefined)).toBe(false);
  });

  test("tells the production host from any other", () => {
    expect(isServedFromProduction("hone.example.com", "https://hone.example.com")).toBe(true);
    expect(isServedFromProduction("HONE.example.com", "https://hone.example.com")).toBe(true);
    expect(isServedFromProduction("hone-git-x.vercel.app", "https://hone.example.com")).toBe(false);
    expect(isServedFromProduction(null, "https://hone.example.com")).toBe(false);
  });
});
