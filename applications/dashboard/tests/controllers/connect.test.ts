import { describe, expect, test } from "bun:test";

import { listProjectGroups } from "@/controllers/connect";

import { createFakeVercel, jsonResponse } from "@/../tests/support/vercel";

describe("listProjectGroups", () => {
  test("groups projects by team and drops empty groups", async () => {
    const fake = createFakeVercel([
      jsonResponse({
        teams: [
          { id: "team_1", slug: "acme", name: "Acme" },
          { id: "team_2", slug: "empty", name: "Empty" },
        ],
      }),
      jsonResponse([{ id: "prj_2", name: "work-agent" }]),
      jsonResponse([]),
    ]);

    const groups = await listProjectGroups(fake.context);

    expect(groups.map((group) => group.label)).toEqual(["Acme"]);
    expect(groups[0]?.teamId).toBe("team_1");
  });

  test("skips a scope the token cannot read when another one works", async () => {
    const fake = createFakeVercel([
      jsonResponse({
        teams: [
          { id: "team_2", slug: "closed", name: "Closed" },
          { id: "team_1", slug: "acme", name: "Acme" },
        ],
      }),
      jsonResponse({}, 403),
      jsonResponse([{ id: "prj_2", name: "work-agent" }]),
    ]);

    const groups = await listProjectGroups(fake.context);

    expect(groups.map((group) => group.label)).toEqual(["Acme"]);
  });

  test("fails when no scope can be read", async () => {
    const fake = createFakeVercel([jsonResponse({ teams: [] }), jsonResponse({}, 403)]);

    await expect(listProjectGroups(fake.context)).rejects.toThrow("no permission");
  });
});
