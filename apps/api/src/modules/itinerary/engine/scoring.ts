export type ScoreInput = {
  interestMatch: number;
  budgetFit: number;
  constraintPenalty: number;
  diversityBonus: number;
  durationFit: number;
};

export function scorePoi(input: ScoreInput): number {
  const weighted =
    input.interestMatch * 0.35 +
    input.budgetFit * 0.25 +
    input.diversityBonus * 0.15 +
    input.durationFit * 0.25 -
    input.constraintPenalty * 0.4;

  return Number(Math.max(0, weighted).toFixed(2));
}
