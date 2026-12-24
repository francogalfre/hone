import { generateText, stepCountIs } from "ai";

import { writeInstructions } from "@hone/dentist/agent/instructions";
import { MAXIMUM_STEPS_PER_ANSWER } from "@hone/dentist/agent/limits";
import { DENTIST_FUNCTION_ID } from "@hone/dentist/agent/names";
import type { AnswerPatientRequest } from "@hone/dentist/agent/schema";
import { createDentistToolSet } from "@hone/dentist/tools/set";

export async function answerPatient(request: AnswerPatientRequest): Promise<string> {
  const generation = await generateText({
    model: request.model,
    instructions: writeInstructions(request.patientName),
    messages: request.messages,
    tools: createDentistToolSet(request.calendar),
    stopWhen: stepCountIs(MAXIMUM_STEPS_PER_ANSWER),
    runtimeContext: { conversationId: request.conversationId },
    telemetry: {
      functionId: DENTIST_FUNCTION_ID,
      includeRuntimeContext: { conversationId: true },
    },
  });

  return generation.text;
}
