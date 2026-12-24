import type { ReactNode } from "react";

import { Alert } from "@/app/connect/components/alert";
import { SubmitButton } from "@/app/connect/components/button";
import type { ProjectState } from "@/schemas/connect";

type ProjectStepProperties = {
  formAction: (formData: FormData) => void;
  state: ProjectState;
};

export function ProjectStep(properties: ProjectStepProperties): ReactNode {
  return (
    <form action={properties.formAction} className="flex flex-col gap-5">
      <input type="hidden" name="step" value="project" />
      <input type="hidden" name="token" value={properties.state.token} />

      <div className="flex flex-col gap-2">
        <label htmlFor="projectId" className="font-medium">
          Your agent&apos;s project
        </label>
        <select
          id="projectId"
          name="projectId"
          required
          defaultValue=""
          className="w-full rounded-lg border border-line bg-paper px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <option value="" disabled>
            Choose a project
          </option>
          {properties.state.groups.map((group) => (
            <optgroup key={group.teamId ?? "personal"} label={group.label}>
              {group.projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <p className="text-sm text-muted">
          Hone adds HONE_URL and HONE_TOKEN to production and preview.
        </p>
      </div>

      {properties.state.error === null ? null : <Alert message={properties.state.error} />}

      <SubmitButton label="Connect" pendingLabel="Connecting" />
    </form>
  );
}
