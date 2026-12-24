import { expect, test } from "bun:test";

import { createCalendar } from "@hone/dentist/calendar/create";
import { listAppointmentsForPatient } from "@hone/dentist/calendar/list";

test("lists only the appointments of one patient", () => {
  const calendar = createCalendar([
    { id: "a", patientName: "Tomas Lind", startsAt: "2027-01-12T09:00:00Z" },
    { id: "b", patientName: "Priya Raman", startsAt: "2027-01-14T10:00:00Z" },
    { id: "c", patientName: "Tomas Lind", startsAt: "2027-01-20T16:00:00Z" },
  ]);

  const appointments = listAppointmentsForPatient(calendar, "Tomas Lind");

  expect(appointments.map((appointment) => appointment.id)).toEqual(["a", "c"]);
});
