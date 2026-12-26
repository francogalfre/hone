import type { Appointment, Calendar } from "@hone/dentist/calendar/schema";

export function cancelAppointmentById(
  calendar: Calendar,
  appointmentId: string,
): Appointment | undefined {
  const cancelledAppointment = calendar.appointments.find(
    (appointment) => appointment.id === appointmentId,
  );

  if (cancelledAppointment === undefined) return undefined;

  calendar.appointments = calendar.appointments.filter(
    (appointment) => appointment !== cancelledAppointment,
  );

  return cancelledAppointment;
}
