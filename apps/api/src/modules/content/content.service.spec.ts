import { NotFoundException } from "@nestjs/common";
import { PublishStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { ContentService } from "./content.service";

describe("ContentService", () => {
  const prisma = {
    region: {
      findMany: jest.fn(),
      findFirst: jest.fn()
    },
    pOI: {
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn()
    },
    tip: {
      findMany: jest.fn(),
      count: jest.fn()
    },
    foodItem: {
      findMany: jest.fn(),
      count: jest.fn()
    },
    event: {
      findMany: jest.fn(),
      count: jest.fn()
    },
    $transaction: jest.fn()
  } as unknown as PrismaService;

  const service = new ContentService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("lists published regions", async () => {
    (prisma.region.findMany as jest.Mock).mockResolvedValue([{ slug: "galle" }]);

    const result = await service.listRegions();

    expect(result).toEqual([{ slug: "galle" }]);
    expect(prisma.region.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { status: PublishStatus.PUBLISHED } })
    );
  });

  it("throws if region is missing for POI list", async () => {
    (prisma.region.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(service.listPoisByRegion("missing", { page: 1, limit: 20 })).rejects.toBeInstanceOf(
      NotFoundException
    );
  });

  it("returns paginated POIs", async () => {
    (prisma.region.findFirst as jest.Mock).mockResolvedValue({ id: "r1", slug: "galle", name: "Galle" });
    (prisma.$transaction as jest.Mock).mockResolvedValue([[{ id: "p1", title: "Galle Fort" }], 1]);

    const result = await service.listPoisByRegion("galle", { page: 1, limit: 20, category: "heritage" });

    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
  });

  it("returns POI detail with required fields", async () => {
    (prisma.pOI.findFirst as jest.Mock).mockResolvedValue({
      id: "p1",
      title: "Galle Fort",
      bestTime: "Evening",
      durationMin: 120,
      warnings: ["Crowded"],
      equipment: ["Hat"]
    });

    const result = await service.getPoiById("p1");

    expect(result.bestTime).toBeDefined();
    expect(result.durationMin).toBeDefined();
    expect(Array.isArray(result.warnings)).toBe(true);
    expect(Array.isArray(result.equipment)).toBe(true);
  });
});
