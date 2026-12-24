import { z } from "zod";

export const appointmentSchema = z.object({
  id: z.string(),
  patientName: z.string(),
  startsAt: z.iso.datetime(),
});

export type Appointment = z.infer<typeof appointmentSchema>;

export type Calendar = { appointments: Appointment[] };

export type BookSlotRequest = { patientName: string; startsAt: string };
