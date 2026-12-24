import type { Appointment, Calendar } from "@hone/dentist/calendar/schema";

export function listAppointmentsForPatient(calendar: Calendar, patientName: string): Appointment[] {
  return calendar.appointments.filter((appointment) => appointment.patientName === patientName);
}
