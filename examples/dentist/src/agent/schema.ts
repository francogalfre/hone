import type { LanguageModel, ModelMessage } from "ai";

import type { Calendar } from "@hone/dentist/calendar/schema";

export type AnswerPatientRequest = {
  model: LanguageModel;
  calendar: Calendar;
  patientName: string;
  messages: ModelMessage[];
  conversationId: string;
};
