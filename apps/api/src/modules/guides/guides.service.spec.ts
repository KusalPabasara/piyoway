import { BadRequestException } from "@nestjs/common";
import { GuideApplicationStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { GuidesService } from "./guides.service";

describe("GuidesService", () => {
  const prisma = {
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
    user: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  } as unknown as PrismaService;

  const service = new GuidesService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("rejects duplicate pending applications by email", async () => {
    (prisma.guideApplication.findFirst as jest.Mock).mockResolvedValue({ id: "ga_1" });

    await expect(
      service.submitApplication({
        fullName: "Test User",
        email: "test@example.com",
        languages: ["English"],
        coverageArea: ["Galle"],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("creates a new guide application", async () => {
    (prisma.guideApplication.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: "user_1" });
    (prisma.guideApplication.create as jest.Mock).mockResolvedValue({ id: "ga_2", status: "PENDING" });

    const result = await service.submitApplication({
      fullName: "Test User",
      email: "test2@example.com",
      languages: ["English", "Sinhala"],
      coverageArea: ["Galle"],
      certifications: ["SLTDA"],
    });

    expect(result.id).toBe("ga_2");
    expect(prisma.guideApplication.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        userId: "user_1",
        languages: ["English", "Sinhala"],
        certifications: ["SLTDA"],
      }),
    }));
  });

  it("updates review status to approved", async () => {
    (prisma.guideApplication.findUnique as jest.Mock).mockResolvedValue({
      id: "ga_3",
      status: GuideApplicationStatus.PENDING,
    });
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

  it("rejects re-reviewing a finalized application", async () => {
    (prisma.guideApplication.findUnique as jest.Mock).mockResolvedValue({
      id: "ga_4",
      status: GuideApplicationStatus.REJECTED,
    });

    await expect(
      service.reviewApplication(
        "ga_4",
        { status: GuideApplicationStatus.APPROVED },
        "admin@piyoway.com",
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
