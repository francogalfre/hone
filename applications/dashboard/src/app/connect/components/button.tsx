"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type SubmitButtonProperties = {
  label: string;
  pendingLabel: string;
};

export function SubmitButton(properties: SubmitButtonProperties): ReactNode {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-ink px-5 py-3 font-medium text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60"
    >
      {pending ? properties.pendingLabel : properties.label}
    </button>
  );
}
