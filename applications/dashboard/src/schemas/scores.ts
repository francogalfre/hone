export type ScoreEntry = { scorerName: string; score: ScoreView | undefined };

export type ScoreView = {
  label: string;
  isPassing: boolean;
  reason: string;
  scorerVersion: string;
};
