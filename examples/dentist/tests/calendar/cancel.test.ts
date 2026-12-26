import { expect, test } from "bun:test";

import { cancelAppointmentById } from "@hone/dentist/calendar/cancel";
import { createCalendar } from "@hone/dentist/calendar/create";

const SEED_APPOINTMENT = {
  id: "seed",
  patientName: "Tomas Lind",
  startsAt: "2027-01-12T09:00:00Z",
};

test("removes the appointment with the given id", () => {
  const calendar = createCalendar([SEED_APPOINTMENT]);

  const cancelledAppointment = cancelAppointmentById(calendar, "seed");

  expect(cancelledAppointment).toEqual(SEED_APPOINTMENT);
  expect(calendar.appointments).toHaveLength(0);
});

test("leaves the calendar unchanged for an unknown id", () => {
  const calendar = createCalendar([SEED_APPOINTMENT]);

  const cancelledAppointment = cancelAppointmentById(calendar, "missing");

  expect(cancelledAppointment).toBeUndefined();
  expect(calendar.appointments).toHaveLength(1);
});
