import type { ReactNode } from "react";

import type { RecordedMessage } from "@hone/sdk/trace/schema";

import { numberMessages } from "@/runs/number";
import { TextBlock } from "@/runs/text";

type MessagesProperties = {
  messages: RecordedMessage[];
};

export function Messages(properties: MessagesProperties): ReactNode {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-medium tracking-tight">Messages</h2>

      <ul className="flex flex-col gap-4">
        {numberMessages(properties.messages).map((numbered) => (
          <li key={numbered.position}>
            <TextBlock label={numbered.message.role} text={numbered.message.text} />
          </li>
        ))}
      </ul>
    </section>
  );
}
