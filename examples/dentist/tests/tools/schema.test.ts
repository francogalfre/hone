import { expect, test } from "bun:test";

import {
  bookAppointmentInputSchema,
  rescheduleAppointmentInputSchema,
} from "@hone/dentist/tools/schema";

test("rejects a booking without a start time", () => {
  const parsed = bookAppointmentInputSchema.safeParse({ patientName: "Tomas Lind" });

  expect(parsed.success).toBe(false);
});

test("accepts a reschedule with a UTC start time", () => {
  const parsed = rescheduleAppointmentInputSchema.safeParse({
    patientName: "Tomas Lind",
    newStartsAt: "2027-01-13T09:00:00Z",
  });

  expect(parsed.success).toBe(true);
});
