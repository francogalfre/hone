import { tool, type Tool } from "ai";

import { cancelAppointmentById } from "@hone/dentist/calendar/cancel";
import type { Calendar } from "@hone/dentist/calendar/schema";
import { cancelAppointmentInputSchema } from "@hone/dentist/tools/schema";
import { CANCEL_APPOINTMENT_DESCRIPTION, NOT_FOUND_REASON } from "@hone/dentist/tools/text";

export function createCancelAppointmentTool(calendar: Calendar): Tool {
  return tool({
    description: CANCEL_APPOINTMENT_DESCRIPTION,
    inputSchema: cancelAppointmentInputSchema,
    execute: (input) => {
      const cancelledAppointment = cancelAppointmentById(calendar, input.appointmentId);

      if (cancelledAppointment === undefined)
        return { isCancelled: false, reason: NOT_FOUND_REASON };

      return { isCancelled: true, cancelledAppointment };
    },
  });
}
