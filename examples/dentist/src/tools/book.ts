import { tool, type Tool } from "ai";

import { bookSlot } from "@hone/dentist/calendar/book";
import type { Calendar } from "@hone/dentist/calendar/schema";
import { bookAppointmentInputSchema } from "@hone/dentist/tools/schema";
import { BOOK_APPOINTMENT_DESCRIPTION, SLOT_TAKEN_REASON } from "@hone/dentist/tools/text";

export function createBookAppointmentTool(calendar: Calendar): Tool {
  return tool({
    description: BOOK_APPOINTMENT_DESCRIPTION,
    inputSchema: bookAppointmentInputSchema,
    execute: (input) => {
      const appointment = bookSlot(calendar, input);

      if (appointment === undefined) return { isBooked: false, reason: SLOT_TAKEN_REASON };

      return { isBooked: true, appointment };
    },
  });
}
