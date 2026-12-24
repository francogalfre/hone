import type { ReactNode } from "react";

import type { RecordedMessage } from "@hone/sdk/trace/schema";

import { TextBlock } from "@/app/runs/[id]/components/text";

type MessagesProperties = {
  messages: RecordedMessage[];
};

export function Messages(properties: MessagesProperties): ReactNode {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-medium tracking-tight">Messages</h2>

      <ul className="flex flex-col gap-4">
        {properties.messages.map((message, index) => {
          const position = index + 1;

          return (
            <li key={position}>
              <TextBlock label={message.role} text={message.text} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
