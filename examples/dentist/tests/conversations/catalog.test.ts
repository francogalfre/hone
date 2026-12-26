import { expect, test } from "bun:test";

import { DENTIST_CONVERSATIONS } from "@hone/dentist/conversations/catalog";

test("holds twelve conversations with unique ids", () => {
  const identifiers = DENTIST_CONVERSATIONS.map((conversation) => conversation.id);

  expect(identifiers).toHaveLength(12);
  expect(new Set(identifiers).size).toBe(12);
});

test("gives every conversation at least one patient turn", () => {
  const conversationsWithoutTurns = DENTIST_CONVERSATIONS.filter(
    (conversation) => conversation.userTurns.length === 0,
  );

  expect(conversationsWithoutTurns).toHaveLength(0);
});
