import { tool, type Tool } from "ai";

import { bookSlot } from "@hone/dentist/calendar/book";
import type { Calendar } from "@hone/dentist/calendar/schema";
import { rescheduleAppointmentInputSchema } from "@hone/dentist/tools/schema";
import {
  RESCHEDULE_APPOINTMENT_DESCRIPTION,
  RESCHEDULE_NOTE,
  SLOT_TAKEN_REASON,
} from "@hone/dentist/tools/text";

export function createRescheduleAppointmentTool(calendar: Calendar): Tool {
  return tool({
    description: RESCHEDULE_APPOINTMENT_DESCRIPTION,
    inputSchema: rescheduleAppointmentInputSchema,
    execute: (input) => {
      const newAppointment = bookSlot(calendar, {
        patientName: input.patientName,
        startsAt: input.newStartsAt,
      });

      if (newAppointment === undefined) return { isRescheduled: false, reason: SLOT_TAKEN_REASON };

      return { isRescheduled: true, newAppointment, note: RESCHEDULE_NOTE };
    },
  });
}
