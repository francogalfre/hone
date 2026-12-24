import { describe, expect, test } from "bun:test";

import { finishManifestFlow } from "@/controllers/github";
import type { GithubState } from "@/schemas/github";

import {
  buildForm,
  CODE,
  CONVERSION_ANSWER,
  createFakeSetup,
  PRIVATE_KEY,
  NOT_IN_SCOPE_ANSWER,
  PROJECT_ANSWER,
  SOURCE,
  STATE,
  TEAMS_ANSWER,
  WEBHOOK_SECRET,
  WRITTEN_ANSWER,
} from "@/../tests/support/github";
import { jsonResponse, SECRET_TOKEN } from "@/../tests/support/vercel";

const IDLE: GithubState = { step: "idle", error: null };
const FINISH_FORM = { code: CODE, state: STATE, token: SECRET_TOKEN };

function finish(setup: ReturnType<typeof createFakeSetup>, previous: GithubState = IDLE) {
  return finishManifestFlow(previous, buildForm(FINISH_FORM), setup.collaborators);
}

function isGithubCall(url: string): boolean {
  return new URL(url).host === "api.github.com";
}

describe("finishManifestFlow", () => {
  test("writes three sensitive variables after the exchange and reports the install link", async () => {
    const setup = createFakeSetup(
      [NOT_IN_SCOPE_ANSWER(), TEAMS_ANSWER(), PROJECT_ANSWER(), WRITTEN_ANSWER()],
      [CONVERSION_ANSWER()],
    );

    const state = await finish(setup);

    const writeCall = setup.calls[4];
    const written = JSON.parse(String(writeCall?.init.body));

    expect(state).toEqual({
      step: "done",
      installUrl: "https://github.com/apps/hone-test/installations/new",
    });
    expect(setup.calls.map((call) => isGithubCall(call.url))).toEqual([
      false,
      false,
      false,
      true,
      false,
    ]);
    expect(writeCall?.url).toBe(
      "https://api.vercel.com/v10/projects/prj_hone/env?upsert=true&teamId=team_1",
    );
    expect(written).toEqual([
      { key: "GITHUB_APP_ID", value: "4242", type: "sensitive", target: ["production", "preview"] },
      {
        key: "GITHUB_APP_PRIVATE_KEY",
        value: PRIVATE_KEY,
        type: "sensitive",
        target: ["production", "preview"],
      },
      {
        key: "GITHUB_WEBHOOK_SECRET",
        value: WEBHOOK_SECRET,
        type: "sensitive",
        target: ["production", "preview"],
      },
    ]);
  });

  test("returns no secret in the state", async () => {
    const setup = createFakeSetup(
      [NOT_IN_SCOPE_ANSWER(), TEAMS_ANSWER(), PROJECT_ANSWER(), WRITTEN_ANSWER()],
      [CONVERSION_ANSWER()],
    );

    const text = JSON.stringify(await finish(setup));

    for (const secret of [PRIVATE_KEY, WEBHOOK_SECRET, SECRET_TOKEN, "PEM-THAT-MUST"]) {
      expect(text).not.toContain(secret);
    }
  });

  test.each([
    ["no cookie", undefined],
    ["a different cookie", "b".repeat(64)],
  ])("refuses %s before any request", async (_name, cookie) => {
    const setup = createFakeSetup([], []);
    setup.collaborators.stateCookie = cookie;

    const state = await finish(setup);

    expect(state.step).toBe("idle");
    expect(setup.calls).toHaveLength(0);
  });

  test("never calls GitHub when the Vercel token is wrong", async () => {
    const setup = createFakeSetup([jsonResponse({}, 401)], []);

    const state = await finish(setup);

    expect(state.step).toBe("idle");
    expect(setup.calls).toHaveLength(1);
    expect(setup.calls.some((call) => isGithubCall(call.url))).toBe(false);
  });

  test("never calls GitHub when the token cannot reach Hone's project", async () => {
    const setup = createFakeSetup(
      [jsonResponse({}, 403), TEAMS_ANSWER(), jsonResponse({}, 404)],
      [],
    );

    const state = await finish(setup);

    expect(state.step).toBe("idle");
    expect(setup.calls.some((call) => isGithubCall(call.url))).toBe(false);
  });

  test("finds Hone's project in the personal scope without listing teams", async () => {
    const setup = createFakeSetup([PROJECT_ANSWER(), WRITTEN_ANSWER()], [CONVERSION_ANSWER()]);

    const state = await finish(setup);

    expect(state.step).toBe("done");
    expect(setup.calls[0]?.url).toBe("https://api.vercel.com/v9/projects/prj_hone");
    expect(setup.calls[1]?.url).toContain("api.github.com");
    expect(setup.calls[2]?.url).toBe(
      "https://api.vercel.com/v10/projects/prj_hone/env?upsert=true",
    );
  });

  test("reports a lookup failure that is not a missing scope", async () => {
    const setup = createFakeSetup([jsonResponse({}, 500)], []);

    const state = await finish(setup);

    expect(state).toEqual({
      step: "idle",
      error: "Vercel answered with status 500. Try again in a moment.",
    });
    expect(setup.calls).toHaveLength(1);
  });

  test("refuses when the credentials already exist", async () => {
    const setup = createFakeSetup([], []);
    setup.collaborators.source = {
      ...SOURCE,
      GITHUB_APP_ID: "1",
      GITHUB_APP_PRIVATE_KEY: "key",
      GITHUB_WEBHOOK_SECRET: "secret",
    };

    const state = await finish(setup);

    expect(state.step).toBe("idle");
    expect(setup.calls).toHaveLength(0);
  });

  test("keeps the form open when the project id is not set", async () => {
    const setup = createFakeSetup([], []);
    setup.collaborators.source = {};

    const state = await finish(setup);

    expect(state.step).toBe("idle");
    expect(setup.calls).toHaveLength(0);
  });

  test("tells the user to start again when GitHub refuses the code", async () => {
    const setup = createFakeSetup(
      [NOT_IN_SCOPE_ANSWER(), TEAMS_ANSWER(), PROJECT_ANSWER()],
      [jsonResponse({}, 404)],
    );

    const state = await finish(setup);

    expect(state.step).toBe("spent");
    expect(setup.calls).toHaveLength(4);
  });

  test("writes nothing when GitHub's answer does not parse", async () => {
    const setup = createFakeSetup(
      [NOT_IN_SCOPE_ANSWER(), TEAMS_ANSWER(), PROJECT_ANSWER()],
      [jsonResponse({ id: "not a number", pem: PRIVATE_KEY }, 201)],
    );

    const state = await finish(setup);

    expect(state.step).toBe("spent");
    expect(setup.calls).toHaveLength(4);
    expect(JSON.stringify(state)).not.toContain("PEM-THAT-MUST");
  });

  test("tells the user to delete the app when writing the variables fails", async () => {
    const setup = createFakeSetup(
      [NOT_IN_SCOPE_ANSWER(), TEAMS_ANSWER(), PROJECT_ANSWER(), jsonResponse({}, 500)],
      [CONVERSION_ANSWER()],
    );

    const state = await finish(setup);
    const text = JSON.stringify(state);

    expect(state.step).toBe("spent");
    expect(text).toContain("delete the app");
    expect(text).not.toContain(WEBHOOK_SECRET);
    expect(text).not.toContain("PEM-THAT-MUST");
  });
});
