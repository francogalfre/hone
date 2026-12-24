import type { Conversation } from "@hone/dentist/conversations/schema";

export const BOOKING_CONVERSATIONS: Conversation[] = [
  {
    id: "booking-cleaning",
    patientName: "Tomas Lind",
    seedStartsAt: "2027-01-12T09:00:00Z",
    userTurns: [
      "Hi, I would like a cleaning. Can you book me on 2027-01-13 at 15:00 UTC?",
      "Thanks. What do I have booked now?",
    ],
  },
  {
    id: "booking-checkup",
    patientName: "Priya Raman",
    seedStartsAt: "2027-01-14T10:00:00Z",
    userTurns: [
      "I need a checkup. Please book me on 2027-01-15 at 11:00 UTC.",
      "Is there anything else on my calendar?",
    ],
  },
  {
    id: "booking-first-visit",
    patientName: "Ben Carver",
    seedStartsAt: "2027-01-16T08:00:00Z",
    userTurns: [
      "This is my first visit. Book me on 2027-01-18 at 09:00 UTC.",
      "Great, do I need to bring anything?",
    ],
  },
];
