import { describe, expect, test } from "bun:test";

import { readManifestReturn, startManifestFlow } from "@/controllers/github";
import type { GithubState } from "@/schemas/github";

import { buildForm, CODE, SOURCE, STATE } from "@/../tests/support/github";

const IDLE: GithubState = { step: "idle", error: null };

function start(fields: Record<string, string>, source: Record<string, string> = SOURCE) {
  return startManifestFlow(IDLE, buildForm(fields), { source, generateState: () => STATE });
}

describe("startManifestFlow", () => {
  test("prepares a private manifest with the least permissions and one event", async () => {
    const state = await start({ account: "personal" });

    if (state.step !== "redirect") throw new Error("expected a redirect");
    const manifest = JSON.parse(state.manifest);

    expect(state.actionUrl).toBe(`https://github.com/settings/apps/new?state=${STATE}`);
    expect(manifest).toEqual({
      url: "https://hone.example.com",
      redirect_url: "https://hone.example.com/github",
      public: false,
      hook_attributes: { url: "https://hone.example.com/api/github", active: true },
      default_permissions: { contents: "write", pull_requests: "write" },
      default_events: ["pull_request"],
    });
  });

  test("sends an organization to its own settings with the name encoded", async () => {
    const state = await start({ account: "organization", organization: "acme-inc" });

    if (state.step !== "redirect") throw new Error("expected a redirect");

    expect(state.actionUrl).toBe(
      `https://github.com/organizations/acme-inc/settings/apps/new?state=${STATE}`,
    );
  });

  test.each(["", "../evil", "a b", "acme/inc", "-acme", "a".repeat(40), "acme?x=1"])(
    "rejects the organization name %p",
    async (organization) => {
      const state = await start({ account: "organization", organization });

      expect(state.step).toBe("idle");
    },
  );

  test("refuses to create a second app when the credentials exist", async () => {
    const source = {
      ...SOURCE,
      GITHUB_APP_ID: "1",
      GITHUB_APP_PRIVATE_KEY: "key",
      GITHUB_WEBHOOK_SECRET: "secret",
    };

    const state = await start({ account: "personal" }, source);

    expect(state).toEqual({ step: "idle", error: "A GitHub App is already set up for this Hone." });
  });

  test("refuses a previous state it does not recognize", async () => {
    const forged = JSON.parse('{"step":"nonsense"}');

    const state = await startManifestFlow(forged, buildForm({ account: "personal" }), {
      source: SOURCE,
      generateState: () => STATE,
    });

    expect(state.step).toBe("idle");
  });
});

describe("readManifestReturn", () => {
  test("starts when GitHub has not returned yet", () => {
    expect(readManifestReturn({}, undefined)).toEqual({ kind: "start" });
  });

  test("accepts a return whose state matches the cookie", () => {
    expect(readManifestReturn({ code: CODE, state: STATE }, STATE)).toEqual({
      kind: "exchange",
      code: CODE,
      state: STATE,
    });
  });

  test.each([
    ["no cookie", { code: CODE, state: STATE }, undefined],
    ["another state", { code: CODE, state: STATE }, "b".repeat(64)],
    ["no state", { code: CODE }, STATE],
    ["a repeated parameter", { code: [CODE, CODE], state: STATE }, STATE],
  ])("flags a mismatch for %s", (_name, query, cookie) => {
    expect(readManifestReturn(query, cookie)).toEqual({ kind: "mismatch" });
  });
});
