import { describe, expect, test } from "bun:test";

import { connectProject } from "@/vercel/connect";
import { listProjects } from "@/vercel/projects";
import { listTeams } from "@/vercel/teams";

import {
  SECRET_TOKEN,
  createFailingContext,
  createFakeVercel,
  createHangingContext,
  jsonResponse,
} from "@/../tests/vercel/fake";

async function readFailure<Result>(action: () => Promise<Result>): Promise<string> {
  try {
    await action();
  } catch (error) {
    return error instanceof Error ? error.message : "";
  }

  return "";
}

describe("listTeams", () => {
  test("reads the teams and sends the token as a bearer header", async () => {
    const fake = createFakeVercel([
      jsonResponse({ teams: [{ id: "team_1", slug: "acme", name: "Acme", extra: true }] }),
    ]);

    const teams = await listTeams(fake.context);

    expect(teams).toEqual([{ id: "team_1", slug: "acme", name: "Acme" }]);
    expect(fake.calls[0]?.url).toBe("https://api.vercel.com/v2/teams?limit=100");
    expect(new Headers(fake.calls[0]?.init.headers).get("authorization")).toBe(
      `Bearer ${SECRET_TOKEN}`,
    );
  });
});

describe("listProjects", () => {
  test("reads the array answer", async () => {
    const fake = createFakeVercel([jsonResponse([{ id: "prj_1", name: "agent" }])]);

    const projects = await listProjects(fake.context, null);

    expect(projects).toEqual([{ id: "prj_1", name: "agent" }]);
    expect(fake.calls[0]?.url).toBe("https://api.vercel.com/v10/projects?limit=100");
  });

  test("follows pagination with the team id", async () => {
    const fake = createFakeVercel([
      jsonResponse({ projects: [{ id: "prj_1", name: "one" }], pagination: { next: 1700000000 } }),
      jsonResponse({ projects: [{ id: "prj_2", name: "two" }], pagination: { next: null } }),
    ]);

    const projects = await listProjects(fake.context, "team_1");

    expect(projects.map((project) => project.id)).toEqual(["prj_1", "prj_2"]);
    expect(fake.calls[0]?.url).toBe("https://api.vercel.com/v10/projects?limit=100&teamId=team_1");
    expect(fake.calls[1]?.url).toBe(
      "https://api.vercel.com/v10/projects?limit=100&teamId=team_1&from=1700000000",
    );
  });

  test("stops after ten pages", async () => {
    const pages = Array.from({ length: 12 }, (_, index) =>
      jsonResponse({
        projects: [{ id: `prj_${index}`, name: "p" }],
        pagination: { next: `token-${index}` },
      }),
    );
    const fake = createFakeVercel(pages);

    const projects = await listProjects(fake.context, null);

    expect(fake.calls).toHaveLength(10);
    expect(projects).toHaveLength(10);
  });
});

describe("connectProject", () => {
  const request = {
    projectId: "prj_1",
    teamId: "team_1",
    honeUrl: "https://hone.vercel.app",
    honeToken: "t".repeat(32),
  };

  test("upserts both variables for production and preview", async () => {
    const fake = createFakeVercel([jsonResponse({ created: {}, failed: [] })]);

    await connectProject({ ...request, context: fake.context });

    const call = fake.calls[0];
    const body = JSON.parse(String(call?.init.body));

    expect(call?.init.method).toBe("POST");
    expect(call?.url).toBe(
      "https://api.vercel.com/v10/projects/prj_1/env?upsert=true&teamId=team_1",
    );
    expect(body).toEqual([
      {
        key: "HONE_URL",
        value: "https://hone.vercel.app",
        type: "plain",
        target: ["production", "preview"],
      },
      {
        key: "HONE_TOKEN",
        value: "t".repeat(32),
        type: "sensitive",
        target: ["production", "preview"],
      },
    ]);
  });

  test("omits the team id for a personal project", async () => {
    const fake = createFakeVercel([jsonResponse({ created: {}, failed: [] })]);

    await connectProject({ ...request, teamId: null, context: fake.context });

    expect(fake.calls[0]?.url).toBe("https://api.vercel.com/v10/projects/prj_1/env?upsert=true");
  });

  test("fails when Vercel reports a failed variable", async () => {
    const fake = createFakeVercel([
      jsonResponse({ created: {}, failed: [{ error: { code: "forbidden", message: "no" } }] }),
    ]);

    const message = await readFailure(() => connectProject({ ...request, context: fake.context }));

    expect(message).toContain("could not save every variable");
  });
});

describe("errors", () => {
  test("tells the user what to do after a 401", async () => {
    const fake = createFakeVercel([jsonResponse({ error: { code: "forbidden" } }, 401)]);

    const message = await readFailure(() => listTeams(fake.context));

    expect(message).toContain("wrong or expired");
    expect(message).toContain("https://vercel.com/account/tokens");
  });

  test("tells the user what to do after a 403", async () => {
    const fake = createFakeVercel([jsonResponse({}, 403)]);

    const message = await readFailure(() => listProjects(fake.context, "team_1"));

    expect(message).toContain("no permission");
  });

  test("reports an unexpected status", async () => {
    const fake = createFakeVercel([jsonResponse({}, 500)]);

    const message = await readFailure(() => listTeams(fake.context));

    expect(message).toContain("status 500");
  });

  test("rejects an answer that does not match the schema", async () => {
    const fake = createFakeVercel([jsonResponse({ teams: [{ id: 1 }] })]);

    const message = await readFailure(() => listTeams(fake.context));

    expect(message).toContain("format Hone does not understand");
  });

  test("rejects an answer that is not JSON", async () => {
    const fake = createFakeVercel([new Response("<html>", { status: 200 })]);

    const message = await readFailure(() => listTeams(fake.context));

    expect(message).toContain("format Hone does not understand");
  });

  test("reports a network failure", async () => {
    const context = createFailingContext(new Error(`connect failed for ${SECRET_TOKEN}`));

    const message = await readFailure(() => listTeams(context));

    expect(message).toContain("Could not reach Vercel");
  });

  test("gives up after the timeout", async () => {
    const context = createHangingContext(20);

    const message = await readFailure(() => listTeams(context));

    expect(message).toContain("did not answer in time");
  });

  test("never puts the token in an error", async () => {
    const failures = [
      createFakeVercel([jsonResponse({ token: SECRET_TOKEN }, 401)]).context,
      createFakeVercel([jsonResponse({ token: SECRET_TOKEN }, 403)]).context,
      createFakeVercel([jsonResponse({ token: SECRET_TOKEN }, 500)]).context,
      createFakeVercel([jsonResponse({ token: SECRET_TOKEN })]).context,
      createFailingContext(new Error(SECRET_TOKEN)),
      createHangingContext(10),
    ];

    const messages = await Promise.all(
      failures.map((context) => readFailure(() => listTeams(context))),
    );

    for (const message of messages) {
      expect(message).not.toContain(SECRET_TOKEN);
    }
  });
});
