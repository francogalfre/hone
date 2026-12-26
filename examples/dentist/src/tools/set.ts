import type { ToolSet } from "ai";

import type { Calendar } from "@hone/dentist/calendar/schema";
import { createBookAppointmentTool } from "@hone/dentist/tools/book";
import { createCancelAppointmentTool } from "@hone/dentist/tools/cancel";
import { createListAppointmentsTool } from "@hone/dentist/tools/list";
import { createRescheduleAppointmentTool } from "@hone/dentist/tools/reschedule";

export function createDentistToolSet(calendar: Calendar): ToolSet {
  return {
    bookAppointment: createBookAppointmentTool(calendar),
    rescheduleAppointment: createRescheduleAppointmentTool(calendar),
    cancelAppointment: createCancelAppointmentTool(calendar),
    listAppointments: createListAppointmentsTool(calendar),
  };
}
