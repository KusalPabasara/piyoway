import { BadRequestException, NotFoundException } from "@nestjs/common";
import { ReviewTargetType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { ReviewsService } from "./reviews.service";

describe("ReviewsService", () => {
  const prisma = {
    pOI: { findFirst: jest.fn() },
    listing: { findFirst: jest.fn(), update: jest.fn() },
    review: { create: jest.fn(), findMany: jest.fn(), count: jest.fn(), findUnique: jest.fn(), update: jest.fn(), aggregate: jest.fn() },
    reviewReport: { create: jest.fn(), findMany: jest.fn(), count: jest.fn() },
    $transaction: jest.fn()
  } as unknown as PrismaService;

  const service = new ReviewsService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("rejects create with invalid POI target", async () => {
    (prisma.pOI.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(
      service.create(
        { id: "u1" },
        { targetType: ReviewTargetType.POI, targetId: "x", rating: 4, text: "Good place" }
      )
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("creates review for valid listing target", async () => {
    (prisma.listing.findFirst as jest.Mock).mockResolvedValue({ id: "l1" });
    (prisma.review.create as jest.Mock).mockResolvedValue({ id: "r1", rating: 5 });
    (prisma.review.aggregate as jest.Mock).mockResolvedValue({ _avg: { rating: 4.5 }, _count: { _all: 2 } });
    (prisma.listing.update as jest.Mock).mockResolvedValue({ id: "l1", rating: 4.5 });

    const result = await service.create(
      { id: "u1" },
      { targetType: ReviewTargetType.LISTING, targetId: "l1", rating: 5, text: "Excellent" }
    );

    expect(result.id).toBe("r1");
    expect(prisma.listing.update).toHaveBeenCalledWith({
      where: { id: "l1" },
      data: { rating: 4.5 },
    });
  });

  it("lists reviews", async () => {
    (prisma.pOI.findFirst as jest.Mock).mockResolvedValue({ id: "p1" });
    (prisma.$transaction as jest.Mock).mockResolvedValue([[{ id: "r1" }], 1]);

    const result = await service.list({ targetType: ReviewTargetType.POI, targetId: "p1", page: 1, limit: 20 });

    expect(result.total).toBe(1);
  });

  it("throws when reporting missing review", async () => {
    (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(service.report({ id: "u1" }, "missing", "spam")).rejects.toBeInstanceOf(NotFoundException);
  });
});
