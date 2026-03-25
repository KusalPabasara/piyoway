import { NotFoundException } from "@nestjs/common";
import { DiscoverCategory, PublishStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { DiscoverService } from "./discover.service";

describe("DiscoverService", () => {
  const prisma = {
    discoverItem: {
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $transaction: jest.fn(),
  } as unknown as PrismaService;

  const service = new DiscoverService(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("lists published discover items filtered by category", async () => {
    (prisma.$transaction as jest.Mock).mockResolvedValue([
      [
        {
          id: "disc_1",
          slug: "featured-1",
          category: DiscoverCategory.EXPERIENCE,
          title: "The Pekoe Trail",
          subtitle: "Central Highlands",
          image: "/images/experiences/proketail.webp",
          shortDescription: "Short",
          longDescription: "Long description",
          highlights: [],
          tips: [],
          location: "Central Highlands",
          bestTime: "Morning",
          tags: ["Featured"],
          spiceLevel: null,
          regionLabel: null,
          dateLabel: null,
          monthLabel: null,
          lat: null,
          lng: null,
          district: null,
          price: null,
          rating: null,
          duration: "Half Day",
          highlighted: true,
          status: PublishStatus.PUBLISHED,
          createdAt: new Date("2026-03-25T00:00:00.000Z"),
          updatedAt: new Date("2026-03-25T00:00:00.000Z"),
        },
      ],
      1,
    ]);

    const result = await service.listPublic({
      category: DiscoverCategory.EXPERIENCE,
      page: 1,
      limit: 20,
    });

    expect(prisma.$transaction).toHaveBeenCalled();
    expect(result.items[0].category).toBe("experience");
    expect(result.total).toBe(1);
  });

  it("returns one public discover item by slug", async () => {
    (prisma.discoverItem.findFirst as jest.Mock).mockResolvedValue({
      id: "disc_2",
      slug: "vesak",
      category: DiscoverCategory.EVENT,
      title: "Vesak Festival",
      subtitle: null,
      image: "/images/events/Vesak_Poya.webp",
      shortDescription: "Short",
      longDescription: "Long description",
      highlights: ["Lanterns"],
      tips: [],
      location: "Colombo",
      bestTime: null,
      tags: ["Lights"],
      spiceLevel: null,
      regionLabel: null,
      dateLabel: "May Full Moon",
      monthLabel: "May",
      lat: null,
      lng: null,
      district: "Colombo District",
      price: null,
      rating: null,
      duration: null,
      highlighted: false,
      status: PublishStatus.PUBLISHED,
      createdAt: new Date("2026-03-25T00:00:00.000Z"),
      updatedAt: new Date("2026-03-25T00:00:00.000Z"),
    });

    const result = await service.getPublicBySlug("vesak");

    expect(result.slug).toBe("vesak");
    expect(result.category).toBe("event");
    expect(result.date).toBe("May Full Moon");
  });

  it("throws for missing discover items", async () => {
    (prisma.discoverItem.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(service.getPublicBySlug("missing")).rejects.toBeInstanceOf(NotFoundException);
  });
});
