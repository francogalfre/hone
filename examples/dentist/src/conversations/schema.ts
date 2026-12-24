import type { LanguageModel } from "ai";

export type Conversation = {
  id: string;
  patientName: string;
  seedStartsAt: string;
  userTurns: string[];
};

export type PlayConversationRequest = {
  model: LanguageModel;
  conversation: Conversation;
};

export type PlayedTurn = { userTurn: string; answer: string };
