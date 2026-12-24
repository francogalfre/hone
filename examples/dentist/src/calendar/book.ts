import { randomUUID } from "node:crypto";

import type { Appointment, BookSlotRequest, Calendar } from "@hone/dentist/calendar/schema";
import { isSlotTaken } from "@hone/dentist/calendar/slot";

export function bookSlot(calendar: Calendar, request: BookSlotRequest): Appointment | undefined {
  if (isSlotTaken(calendar, request.startsAt)) return undefined;

  const appointment: Appointment = {
    id: randomUUID(),
    patientName: request.patientName,
    startsAt: request.startsAt,
  };

  calendar.appointments.push(appointment);

  return appointment;
}
