import { tool, type Tool } from "ai";

import { listAppointmentsForPatient } from "@hone/dentist/calendar/list";
import type { Calendar } from "@hone/dentist/calendar/schema";
import { listAppointmentsInputSchema } from "@hone/dentist/tools/schema";
import { LIST_APPOINTMENTS_DESCRIPTION } from "@hone/dentist/tools/text";

export function createListAppointmentsTool(calendar: Calendar): Tool {
  return tool({
    description: LIST_APPOINTMENTS_DESCRIPTION,
    inputSchema: listAppointmentsInputSchema,
    execute: (input) => ({
      appointments: listAppointmentsForPatient(calendar, input.patientName),
    }),
  });
}
