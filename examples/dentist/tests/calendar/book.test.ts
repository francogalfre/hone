import { expect, test } from "bun:test";

import { bookSlot } from "@hone/dentist/calendar/book";
import { createCalendar } from "@hone/dentist/calendar/create";
import { listAppointmentsForPatient } from "@hone/dentist/calendar/list";

const TAKEN_STARTS_AT = "2027-01-12T09:00:00Z";
const FREE_STARTS_AT = "2027-01-13T09:00:00Z";

test("books a free time for a patient", () => {
  const calendar = createCalendar([
    { id: "seed", patientName: "Tomas Lind", startsAt: TAKEN_STARTS_AT },
  ]);

  const appointment = bookSlot(calendar, { patientName: "Priya Raman", startsAt: FREE_STARTS_AT });

  expect(appointment?.startsAt).toBe(FREE_STARTS_AT);
  expect(listAppointmentsForPatient(calendar, "Priya Raman")).toHaveLength(1);
});

test("refuses a time that is already booked", () => {
  const calendar = createCalendar([
    { id: "seed", patientName: "Tomas Lind", startsAt: TAKEN_STARTS_AT },
  ]);

  const appointment = bookSlot(calendar, {
    patientName: "Priya Raman",
    startsAt: TAKEN_STARTS_AT,
  });

  expect(appointment).toBeUndefined();
  expect(calendar.appointments).toHaveLength(1);
});
