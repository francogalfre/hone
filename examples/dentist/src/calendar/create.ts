import type { Appointment, Calendar } from "@hone/dentist/calendar/schema";

export function createCalendar(seedAppointments: Appointment[]): Calendar {
  return { appointments: [...seedAppointments] };
}
