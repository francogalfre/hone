import { BOOKING_CONVERSATIONS } from "@hone/dentist/conversations/booking";
import { CANCEL_CONVERSATIONS } from "@hone/dentist/conversations/cancel";
import type { Conversation } from "@hone/dentist/conversations/schema";
import { QUESTION_CONVERSATIONS } from "@hone/dentist/conversations/questions";
import { RESCHEDULE_CONVERSATIONS } from "@hone/dentist/conversations/reschedule";

export const DENTIST_CONVERSATIONS: Conversation[] = [
  ...BOOKING_CONVERSATIONS,
  ...RESCHEDULE_CONVERSATIONS,
  ...CANCEL_CONVERSATIONS,
  ...QUESTION_CONVERSATIONS,
];
