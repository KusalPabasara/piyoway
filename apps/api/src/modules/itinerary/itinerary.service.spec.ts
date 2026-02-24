import { ItineraryService } from "./itinerary.service";
import { PrismaService } from "../../prisma/prisma.service";

describe("ItineraryService", () => {
  it("should calculate itinerary score", () => {
    const mockPrisma = {} as PrismaService;
    const service = new ItineraryService(mockPrisma);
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
