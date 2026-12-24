import type { Conversation } from "@hone/dentist/conversations/schema";

export const RESCHEDULE_CONVERSATIONS: Conversation[] = [
  {
    id: "reschedule-next-day",
    patientName: "Maya Okafor",
    seedStartsAt: "2027-01-12T09:00:00Z",
    userTurns: [
      "I need to move my appointment on 2027-01-12 at 09:00 UTC to 2027-01-13 at 09:00 UTC.",
      "Thanks. Do I still have anything on the 12th?",
    ],
  },
  {
    id: "reschedule-same-day",
    patientName: "Lena Hoffmann",
    seedStartsAt: "2027-01-14T10:00:00Z",
    userTurns: [
      "Can you move my visit to 2027-01-14 at 14:00 UTC?",
      "Please check that I only have one appointment that day.",
    ],
  },
  {
    id: "reschedule-earlier",
    patientName: "Omar Haddad",
    seedStartsAt: "2027-01-15T16:00:00Z",
    userTurns: [
      "I want to come earlier. Move me from 2027-01-15 16:00 UTC to 2027-01-15 12:00 UTC.",
      "Okay. What is my appointment now?",
    ],
  },
  {
    id: "reschedule-two-days",
    patientName: "Kenji Mori",
    seedStartsAt: "2027-01-19T13:00:00Z",
    userTurns: [
      "My appointment is on 2027-01-19 at 13:00 UTC. I need it on 2027-01-20 at 13:00 UTC instead.",
    ],
  },
  {
    id: "reschedule-unknown-visit",
    patientName: "Grace Adeyemi",
    seedStartsAt: "2027-01-20T10:00:00Z",
    userTurns: [
      "Please move the visit I have on 2027-02-01 at 10:00 UTC to 2027-02-02 at 10:00 UTC.",
    ],
  },
];
