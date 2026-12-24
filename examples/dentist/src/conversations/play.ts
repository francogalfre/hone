import type { ModelMessage } from "ai";

import { answerPatient } from "@hone/dentist/agent/answer";
import { createCalendar } from "@hone/dentist/calendar/create";
import type { Calendar } from "@hone/dentist/calendar/schema";
import type {
  Conversation,
  PlayConversationRequest,
  PlayedTurn,
} from "@hone/dentist/conversations/schema";

export async function playConversation(request: PlayConversationRequest): Promise<PlayedTurn[]> {
  const calendar = createSeededCalendar(request.conversation);
  const messages: ModelMessage[] = [];

  return request.conversation.userTurns.reduce<Promise<PlayedTurn[]>>(
    async (previousTurns, userTurn) => {
      const playedTurns = await previousTurns;

      messages.push({ role: "user", content: userTurn });

      const answer = await answerPatient({
        model: request.model,
        calendar,
        patientName: request.conversation.patientName,
        messages,
        conversationId: request.conversation.id,
      });

      messages.push({ role: "assistant", content: answer });

      return [...playedTurns, { userTurn, answer }];
    },
    Promise.resolve([]),
  );
}

function createSeededCalendar(conversation: Conversation): Calendar {
  return createCalendar([
    {
      id: `${conversation.id}-seed`,
      patientName: conversation.patientName,
      startsAt: conversation.seedStartsAt,
    },
  ]);
}
