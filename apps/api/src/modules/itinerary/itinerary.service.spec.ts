import { ItineraryService } from "./itinerary.service";

describe("ItineraryService", () => {
  it("should calculate itinerary score", () => {
    const service = new ItineraryService();
    const score = service.calculateScore({
      interestMatch: 8,
      budgetFit: 8,
      constraintPenalty: 2,
      diversityBonus: 6,
      durationFit: 8
    });

    expect(score).toBeGreaterThan(0);
  });
});
