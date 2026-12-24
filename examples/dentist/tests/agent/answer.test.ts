import { expect, test } from "bun:test";

import { MockLanguageModelV4 } from "ai/test";

import { answerPatient } from "@hone/dentist/agent/answer";
import { createCalendar } from "@hone/dentist/calendar/create";
import { listAppointmentsForPatient } from "@hone/dentist/calendar/list";

type MockOptions = NonNullable<ConstructorParameters<typeof MockLanguageModelV4>[0]>;
type ScriptedStep = Extract<MockOptions["doGenerate"], unknown[]>[number];

const USAGE = {
  inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 5, text: 5, reasoning: undefined },
};

function toolCallStep(toolName: string, input: Record<string, string>): ScriptedStep {
  return {
    content: [
      { type: "tool-call", toolCallId: `call-${toolName}`, toolName, input: JSON.stringify(input) },
    ],
    finishReason: { unified: "tool-calls", raw: undefined },
    usage: USAGE,
    warnings: [],
  };
}

function textStep(text: string): ScriptedStep {
  return {
    content: [{ type: "text", text }],
    finishReason: { unified: "stop", raw: undefined },
    usage: USAGE,
    warnings: [],
  };
}

const SEED_STARTS_AT = "2027-01-12T09:00:00Z";
const NEW_STARTS_AT = "2027-01-13T09:00:00Z";
const PATIENT_NAME = "Maya Okafor";

function createMayaCalendar() {
  return createCalendar([{ id: "seed", patientName: PATIENT_NAME, startsAt: SEED_STARTS_AT }]);
}

test("rescheduling leaves the patient with two appointments", async () => {
  const calendar = createMayaCalendar();
  const model = new MockLanguageModelV4({
    doGenerate: [
      toolCallStep("rescheduleAppointment", {
        patientName: PATIENT_NAME,
        newStartsAt: NEW_STARTS_AT,
      }),
      textStep("Your visit is now on 13 January at 09:00 UTC."),
    ],
  });

  await answerPatient({
    model,
    calendar,
    patientName: PATIENT_NAME,
    messages: [{ role: "user", content: "Move me to 2027-01-13 at 09:00 UTC." }],
    conversationId: "reschedule-test",
  });

  expect(listAppointmentsForPatient(calendar, PATIENT_NAME)).toHaveLength(2);
});

test("cancelling through the cancel tool removes the named appointment", async () => {
  const calendar = createMayaCalendar();
  const model = new MockLanguageModelV4({
    doGenerate: [
      toolCallStep("cancelAppointment", { appointmentId: "seed" }),
      textStep("Your appointment is cancelled."),
    ],
  });

  await answerPatient({
    model,
    calendar,
    patientName: PATIENT_NAME,
    messages: [{ role: "user", content: "Cancel my visit." }],
    conversationId: "cancel-test",
  });

  expect(listAppointmentsForPatient(calendar, PATIENT_NAME)).toHaveLength(0);
});

test("the list tool reads the calendar without changing it", async () => {
  const calendar = createMayaCalendar();
  const model = new MockLanguageModelV4({
    doGenerate: [
      toolCallStep("listAppointments", { patientName: PATIENT_NAME }),
      textStep("You have one appointment."),
    ],
  });

  await answerPatient({
    model,
    calendar,
    patientName: PATIENT_NAME,
    messages: [{ role: "user", content: "What do I have booked?" }],
    conversationId: "list-test",
  });

  expect(listAppointmentsForPatient(calendar, PATIENT_NAME)).toHaveLength(1);
});

test("the agent knows which patient it is talking with", async () => {
  const model = new MockLanguageModelV4({ doGenerate: [textStep("Hello Maya.")] });

  await answerPatient({
    model,
    calendar: createMayaCalendar(),
    patientName: PATIENT_NAME,
    messages: [{ role: "user", content: "Hi." }],
    conversationId: "name-test",
  });

  expect(JSON.stringify(model.doGenerateCalls[0]?.prompt)).toContain(PATIENT_NAME);
});
