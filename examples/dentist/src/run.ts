import { registerHone } from "@hone/sdk";

import { DENTIST_CONVERSATIONS } from "@hone/dentist/conversations/catalog";
import { playConversation } from "@hone/dentist/conversations/play";
import type { Conversation } from "@hone/dentist/conversations/schema";
import { readDentistModelId } from "@hone/dentist/environment/model";

const SEND_FLUSH_WAIT_IN_MILLISECONDS = 3500;

async function main(): Promise<void> {
  const modelId = readDentistModelId(process.env);

  registerHone();

  await DENTIST_CONVERSATIONS.reduce<Promise<void>>(async (previousConversation, conversation) => {
    await previousConversation;

    await playAndPrint(modelId, conversation);
  }, Promise.resolve());

  await waitForSends();
}

async function playAndPrint(modelId: string, conversation: Conversation): Promise<void> {
  const playedTurns = await playConversation({ model: modelId, conversation });

  for (const playedTurn of playedTurns) {
    process.stdout.write(`[${conversation.id}] patient: ${playedTurn.userTurn}\n`);
    process.stdout.write(`[${conversation.id}] dentist: ${playedTurn.answer}\n\n`);
  }
}

function waitForSends(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, SEND_FLUSH_WAIT_IN_MILLISECONDS));
}

await main();
