import type { ReactNode } from "react";

import type { ScoreEntry } from "@/schemas/scores";

type ScoresProperties = {
  entries: ScoreEntry[];
};

type ScoreItemProperties = {
  entry: ScoreEntry;
};

const NOT_JUDGED_LABEL = "Not judged yet";

export function Scores(properties: ScoresProperties): ReactNode {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-medium tracking-tight">Scores</h2>

      <ul className="flex flex-col">
        {properties.entries.map((entry) => (
          <li
            key={entry.scorerName}
            className="border-t border-line py-4 first:border-t-0 first:pt-0"
          >
            <ScoreItem entry={entry} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ScoreItem(properties: ScoreItemProperties): ReactNode {
  const { entry } = properties;

  if (entry.score === undefined) {
    return (
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-medium">{entry.scorerName}</span>
        <span className="text-sm text-gray">{NOT_JUDGED_LABEL}</span>
      </p>
    );
  }

  const verdictClassName = entry.score.isPassing ? "text-pass" : "text-fail";

  return (
    <div className="flex flex-col gap-2">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-medium">{entry.scorerName}</span>
        <span className={`text-sm font-medium ${verdictClassName}`}>
          {entry.score.isPassing ? "Pass" : "Fail"}
        </span>
        <span className="font-mono text-sm text-muted">{entry.score.label}</span>
      </p>

      <p className="text-sm text-muted wrap-anywhere">{entry.score.reason}</p>
    </div>
  );
}
