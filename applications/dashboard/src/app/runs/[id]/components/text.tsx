import type { ReactNode } from "react";

type TextBlockProperties = {
  label: string;
  text: string;
};

const EMPTY_TEXT_LABEL = "Empty";

export function TextBlock(properties: TextBlockProperties): ReactNode {
  const isEmpty = properties.text.length === 0;

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm text-gray">{properties.label}</p>

      <pre
        className={`max-w-full whitespace-pre-wrap rounded-lg border border-line px-4 py-3 font-mono text-sm wrap-anywhere ${isEmpty ? "text-gray" : "text-ink"}`}
      >
        {isEmpty ? EMPTY_TEXT_LABEL : properties.text}
      </pre>
    </div>
  );
}
