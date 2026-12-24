import type { RecordedMessage } from "@hone/sdk/trace/schema";

import type { NumberedMessage } from "@/runs/schema";

export function numberMessages(messages: RecordedMessage[]): NumberedMessage[] {
  return messages.map((message, index) => ({ position: index + 1, message }));
}
