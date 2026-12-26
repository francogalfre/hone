import { z } from "zod";

import { STARTS_AT_DESCRIPTION } from "@hone/dentist/tools/text";

export const bookAppointmentInputSchema = z.object({
  patientName: z.string(),
  startsAt: z.iso.datetime().describe(STARTS_AT_DESCRIPTION),
});

export const rescheduleAppointmentInputSchema = z.object({
  patientName: z.string(),
  newStartsAt: z.iso.datetime().describe(STARTS_AT_DESCRIPTION),
});

export const cancelAppointmentInputSchema = z.object({
  appointmentId: z.string(),
});

export const listAppointmentsInputSchema = z.object({
  patientName: z.string(),
});
