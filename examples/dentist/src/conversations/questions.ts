import type { Conversation } from "@hone/dentist/conversations/schema";

export const QUESTION_CONVERSATIONS: Conversation[] = [
  {
    id: "question-opening-hours",
    patientName: "Felix Wagner",
    seedStartsAt: "2027-01-24T14:00:00Z",
    userTurns: ["What are your opening hours?", "Do you see children too?"],
  },
  {
    id: "question-appointments",
    patientName: "Yuki Tanaka",
    seedStartsAt: "2027-01-25T15:00:00Z",
    userTurns: ["Which appointments do I have?"],
  },
];
