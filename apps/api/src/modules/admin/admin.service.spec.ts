import { AdminService } from "./admin.service";
import { PrismaService } from "../../prisma/prisma.service";
import { CloudinaryAssetsService } from "../../common/services/cloudinary-assets.service";

describe("AdminService", () => {
  const cache = {
    clear: jest.fn(),
  };

  const cloudinaryAssets = {
    uploadImage: jest.fn(),
    deleteImage: jest.fn(),
  } as unknown as CloudinaryAssetsService;

  const prisma = {
    user: {
      count: jest.fn(),
      findMany: jest.fn(),
    },
    profile: {
      findMany: jest.fn(),
    },
    pOI: {
      count: jest.fn(),
      findMany: jest.fn(),
    },
    itinerary: {
      count: jest.fn(),
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
    review: {
      count: jest.fn(),
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
    listing: {
      count: jest.fn(),
      findMany: jest.fn(),
    },
    guideApplication: {
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
    userVisit: {
      count: jest.fn(),
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
  } as unknown as PrismaService;

  const service = new AdminService(prisma, cloudinaryAssets, cache as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns dashboard stats with ordered top places and trip cart metrics", async () => {
    (prisma.user.count as jest.Mock).mockResolvedValue(12);
    (prisma.pOI.count as jest.Mock).mockResolvedValue(9);
    (prisma.itinerary.count as jest.Mock)
      .mockResolvedValueOnce(6)
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(5);
    (prisma.review.count as jest.Mock).mockResolvedValue(7);
    (prisma.listing.count as jest.Mock).mockResolvedValue(3);
    (prisma.user.findMany as jest.Mock)
      .mockResolvedValueOnce([
        {
          id: "user_1",
          email: "traveler@example.com",
          role: "TOURIST",
          createdAt: new Date("2026-03-10T00:00:00.000Z"),
          profile: { fullName: "Traveler One", country: "Sri Lanka" },
        },
      ])
      .mockResolvedValueOnce([
        { createdAt: new Date("2026-01-15T00:00:00.000Z") },
        { createdAt: new Date("2026-03-02T00:00:00.000Z") },
      ]);
    (prisma.pOI.findMany as jest.Mock).mockResolvedValue([
      {
        id: "poi_1",
        title: "Galle Fort",
        status: "PUBLISHED",
        category: { name: "Heritage" },
        _count: { itineraryItems: 8 },
      },
      {
        id: "poi_2",
        title: "Jungle Beach",
        status: "PUBLISHED",
        category: { name: "Beach" },
        _count: { itineraryItems: 3 },
      },
    ]);
    (prisma.review.groupBy as jest.Mock).mockResolvedValue([{ status: "VISIBLE", _count: { id: 5 } }]);
    (prisma.review.findMany as jest.Mock).mockResolvedValue([
      { rating: 5, createdAt: new Date("2026-03-10T00:00:00.000Z") },
      { rating: 2, createdAt: new Date("2026-03-11T00:00:00.000Z") },
    ]);
    (prisma.guideApplication.groupBy as jest.Mock).mockResolvedValue([{ status: "PENDING", _count: { id: 2 } }]);
    (prisma.guideApplication.findMany as jest.Mock).mockResolvedValue([
      { coverageArea: ["Galle", "Matara"] },
    ]);
    (prisma.userVisit.count as jest.Mock).mockResolvedValue(14);
    (prisma.userVisit.groupBy as jest.Mock).mockResolvedValue([{ path: "/explore", _count: { id: 9 } }]);
    (prisma.userVisit.findMany as jest.Mock).mockResolvedValue([
      { path: "/explore", userAgent: "Mozilla/5.0 (iPhone)" },
      { path: "/discover", userAgent: "Mozilla/5.0 (Macintosh)" },
    ]);
    (prisma.itinerary.groupBy as jest.Mock).mockResolvedValue([{ status: "PLANNING", _count: { id: 4 } }]);
    (prisma.itinerary.findMany as jest.Mock).mockResolvedValue([
      { startDate: new Date("2026-03-18T00:00:00.000Z"), startTime: "08:00", status: "PLANNING" },
      { startDate: new Date("2026-04-02T00:00:00.000Z"), startTime: "18:00", status: "ACTIVE" },
    ]);
    (prisma.profile.findMany as jest.Mock).mockResolvedValue([
      { country: "Sri Lanka" },
      { country: "Germany" },
    ]);
    (prisma.listing.findMany as jest.Mock).mockResolvedValue([
      { region: { name: "Southern Coast" }, specialization: "Heritage" },
      { region: { name: "Southern Coast" }, specialization: "Nature" },
    ]);

    const result = await service.getDashboardStats();

    expect(prisma.pOI.findMany).toHaveBeenCalledWith(expect.objectContaining({
      orderBy: { createdAt: "desc" },
    }));
    expect(result.counts.totalVisitEvents).toBe(14);
    expect(result.mostAddedPlaces).toEqual([
      { id: "poi_1", title: "Galle Fort", usageCount: 8 },
      { id: "poi_2", title: "Jungle Beach", usageCount: 3 },
    ]);
    expect(result.tripCartUsage).toEqual({
      totalTripsCreated: 6,
      tripsWithItems: 5,
      completionRate: 83.3,
      byStatus: [{ status: "PLANNING", count: 4 }],
    });
    expect(result.popularPaths).toEqual([{ path: "/explore", count: 9 }]);
    expect(result.counts.localUsers).toBe(1);
    expect(result.counts.foreignUsers).toBe(11);
    expect(result.usersByCountry).toEqual([
      { country: "Sri Lanka", count: 1 },
      { country: "Germany", count: 1 },
    ]);
    expect(result.deviceUsage).toEqual([
      { device: "Mobile", count: 1 },
      { device: "Desktop", count: 1 },
    ]);
    expect(result.guidesByProvince).toEqual([{ province: "Southern Coast", count: 2 }]);
    expect(result.guidesByDistrict).toEqual([
      { district: "Galle", count: 1 },
      { district: "Matara", count: 1 },
    ]);
    expect(result.guideSpecialization).toEqual([
      { specialization: "Heritage", count: 1 },
      { specialization: "Nature", count: 1 },
    ]);
    expect(result.reviewSentiment).toEqual({ positive: 1, negative: 1, neutral: 0 });
    expect(result.signupsByMonth["2026-01"]).toBe(1);
    expect(result.signupsByMonth["2026-03"]).toBe(1);
  });
});
