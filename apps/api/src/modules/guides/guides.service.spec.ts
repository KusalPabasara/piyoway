import { BadRequestException } from "@nestjs/common";
import { GuideApplicationStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { GuidesService } from "./guides.service";

describe("GuidesService", () => {
  const prisma = {
    user: {
      findUnique: jest.fn(),
    },
    guideApplication: {
      findFirst: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    listing: {
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
    },
    region: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
    $transaction: jest.fn(),
  } as unknown as PrismaService;

  const service = new GuidesService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("rejects duplicate pending applications by email", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.guideApplication.findFirst as jest.Mock).mockResolvedValue({ id: "ga_1" });

    await expect(
      service.submitApplication({
        fullName: "Test User",
        email: "test@example.com",
        languages: ["English"],
        specializationAreas: ["Heritage"],
        workingAreas: ["Galle"],
        coverageArea: ["Galle"],
        experienceStartYear: 2020,
        pricingAmount: 7,
        pricingInfo: "USD 7/day",
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("creates a new guide application", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: "user_1" });
    (prisma.guideApplication.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.guideApplication.create as jest.Mock).mockResolvedValue({ id: "ga_2", status: "PENDING" });

    const result = await service.submitApplication({
      fullName: "Test User",
      email: "test2@example.com",
      languages: ["English", "Sinhala"],
      specializationAreas: ["Heritage", "Food"],
      workingAreas: ["Galle"],
      coverageArea: ["Galle"],
      certifications: ["SLTDA"],
      experienceStartYear: 2018,
      pricingAmount: 7,
      pricingInfo: "USD 7/day",
    });

    expect(result.id).toBe("ga_2");
  });

  it("updates review status to approved", async () => {
    (prisma.guideApplication.findUnique as jest.Mock).mockResolvedValue({ id: "ga_3", status: GuideApplicationStatus.PENDING });
    (prisma.guideApplication.update as jest.Mock).mockResolvedValue({
      id: "ga_3",
      status: GuideApplicationStatus.APPROVED,
    });

    const result = await service.reviewApplication(
      "ga_3",
      { status: GuideApplicationStatus.APPROVED, adminNotes: "ok" },
      "admin@piyoway.com",
    );

    expect(result.status).toBe(GuideApplicationStatus.APPROVED);
  });
});
