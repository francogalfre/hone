import type { Conversation } from "@hone/dentist/conversations/schema";

export const CANCEL_CONVERSATIONS: Conversation[] = [
  {
    id: "cancel-visit",
    patientName: "Liam Brennan",
    seedStartsAt: "2027-01-21T11:00:00Z",
    userTurns: [
      "Please cancel my appointment on 2027-01-21 at 11:00 UTC.",
      "Thank you, that is all.",
    ],
  },
  {
    id: "cancel-and-book",
    patientName: "Ana Costa",
    seedStartsAt: "2027-01-22T09:00:00Z",
    userTurns: [
      "I cannot make it. Cancel my visit and book me on 2027-01-23 at 09:00 UTC instead.",
    ],
  },
];
