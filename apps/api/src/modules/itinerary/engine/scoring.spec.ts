import { scorePoi } from "./scoring";

describe("scorePoi", () => {
  it("should reward good matches and low penalties", () => {
    const score = scorePoi({
      interestMatch: 9,
      budgetFit: 8,
      constraintPenalty: 1,
      diversityBonus: 7,
      durationFit: 8
    });

    expect(score).toBeGreaterThan(6);
  });

  it("should clamp negative scores to zero", () => {
    const score = scorePoi({
      interestMatch: 1,
      budgetFit: 1,
      constraintPenalty: 10,
      diversityBonus: 0,
      durationFit: 1
    });

    expect(score).toBe(0);
  });
});
