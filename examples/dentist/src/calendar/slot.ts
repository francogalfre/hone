import type { Calendar } from "@hone/dentist/calendar/schema";

export function isSlotTaken(calendar: Calendar, startsAt: string): boolean {
  return calendar.appointments.some((appointment) => appointment.startsAt === startsAt);
}
