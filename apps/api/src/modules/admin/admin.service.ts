import { ForbiddenException, Inject, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { type Cache } from "cache-manager";
import { PrismaService } from "../../prisma/prisma.service";
import { GuideApplicationStatus, ListingType, PublishStatus, UserRole } from "@prisma/client";
import { CloudinaryAssetsService } from "../../common/services/cloudinary-assets.service";
import { CreateEmergencyContactDto, UpdateEmergencyContactDto } from "./dto/emergency-contact.dto";
import { CreateKeyLocationDto, UpdateKeyLocationDto } from "./dto/key-location.dto";
import { CreatePhraseSetDto, UpdatePhraseSetDto } from "./dto/phrase-set.dto";

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryAssets: CloudinaryAssetsService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) { }

  private async invalidateContentCache(): Promise<void> {
    await this.cache.clear();
  }

  // ─── Dashboard Stats ───

  async getDashboardStats() {
    const safe = async <T>(label: string, query: Promise<T>, fallback: T): Promise<T> => {
      try {
        return await query;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown dashboard query error";
        this.logger.warn(`Dashboard metric "${label}" failed: ${message}`);
        return fallback;
      }
    };

    const [
      totalUsers,
      totalPois,
      totalItineraries,
      totalReviews,
      activeTrips,
      totalGuides,
      _totalDiscoverContent,
      recentUsers,
      topPois,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.pOI.count(),
      this.prisma.itinerary.count(),
      this.prisma.review.count(),
      this.prisma.itinerary.count({ where: { status: 'ACTIVE' } }),
      this.prisma.listing.count({ where: { type: ListingType.GUIDE } }),
      safe(
        "totalDiscoverContent",
        (this.prisma as any).discoverContent?.count?.() ?? Promise.resolve(0),
        0,
      ),
      this.prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, email: true, role: true, createdAt: true, profile: { select: { fullName: true, country: true } } },
      }),
      this.prisma.pOI.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true, status: true, category: { select: { name: true } }, _count: { select: { itineraryItems: true } } },
      }),
    ]);

    const [
      reviewsByStatus,
      applicationByStatus,
      totalVisitEvents,
      visitStats,
      cartUsage,
      itinerariesWithItems,
      profilesWithCountry,
      allVisits,
      itinerariesForSeasonality,
      guidesWithRegions,
      approvedGuideApplications,
      reviewsForSentiment,
    ] = await Promise.all([
      safe(
        "reviewsByStatus",
        this.prisma.review.groupBy({
          by: ['status'],
          _count: { id: true },
        }),
        [],
      ),
      safe(
        "applicationByStatus",
        this.prisma.guideApplication.groupBy({
          by: ["status"],
          _count: { id: true },
        }),
        [],
      ),
      safe("totalVisitEvents", this.prisma.userVisit.count(), 0),
      safe(
        "visitStats",
        this.prisma.userVisit.groupBy({
          by: ["path"],
          _count: { id: true },
          orderBy: { _count: { id: "desc" } },
          take: 8,
        }),
        [],
      ),
      safe(
        "cartUsage",
        this.prisma.itinerary.groupBy({
          by: ["status"],
          _count: { id: true },
        }),
        [],
      ),
      safe("itinerariesWithItems", this.prisma.itinerary.count({ where: { items: { some: {} } } }), 0),
      safe(
        "profilesWithCountry",
        this.prisma.profile.findMany({
          where: { country: { not: null } },
          select: { country: true },
        }),
        [],
      ),
      safe(
        "allVisits",
        this.prisma.userVisit.findMany({
          select: {
            path: true,
            userAgent: true,
          },
        }),
        [],
      ),
      safe(
        "itinerariesForSeasonality",
        this.prisma.itinerary.findMany({
          select: {
            startDate: true,
            startTime: true,
            status: true,
            user: {
              select: {
                profile: {
                  select: {
                    country: true,
                  },
                },
              },
            },
          },
        }),
        [],
      ),
      safe(
        "guidesWithRegions",
        this.prisma.listing.findMany({
          where: { type: ListingType.GUIDE },
          select: {
            region: { select: { name: true } },
            specialization: true,
            specializationAreas: true,
            workingAreas: true,
          },
        }),
        [],
      ),
      safe(
        "approvedGuideApplications",
        this.prisma.guideApplication.findMany({
          where: { status: GuideApplicationStatus.APPROVED },
          select: {
            workingAreas: true,
            coverageArea: true,
          },
        }),
        [],
      ),
      safe(
        "reviewsForSentiment",
        this.prisma.review.findMany({
          select: {
            rating: true,
            createdAt: true,
          },
        }),
        [],
      ),
    ]);

    // User signups by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const userSignups = await this.prisma.user.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    });
    const signupsByMonth: Record<string, number> = {};
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setMonth(date.getMonth() - offset);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      signupsByMonth[key] = 0;
    }
    userSignups.forEach((u) => {
      const key = `${u.createdAt.getFullYear()}-${String(u.createdAt.getMonth() + 1).padStart(2, '0')}`;
      signupsByMonth[key] = (signupsByMonth[key] || 0) + 1;
    });

    const usersByCountryMap = profilesWithCountry.reduce<Record<string, number>>((acc, profile) => {
      const country = (profile.country || "Unknown").trim();
      if (!country) return acc;
      acc[country] = (acc[country] || 0) + 1;
      return acc;
    }, {});

    const usersByCountry = Object.entries(usersByCountryMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([country, count]) => ({ country, count }));

    const localUsers = profilesWithCountry.filter((profile) =>
      (profile.country || "").trim().toLowerCase() === "sri lanka"
    ).length;

    const deviceUsage = allVisits.reduce<Record<string, number>>((acc, visit) => {
      const userAgent = (visit.userAgent || "").toLowerCase();
      const device = /mobile|android|iphone|ipad/.test(userAgent) ? "mobile" : "desktop";
      acc[device] = (acc[device] || 0) + 1;
      return acc;
    }, { mobile: 0, desktop: 0 });

    const uiUsageByPath = allVisits.reduce<Record<string, number>>((acc, visit) => {
      const path = (visit.path || "").toLowerCase();
      let device: "mobile" | "desktop";

      if (path.includes("#mode:mobile")) {
        device = "mobile";
      } else if (path.includes("#mode:desktop")) {
        device = "desktop";
      } else {
        const userAgent = (visit.userAgent || "").toLowerCase();
        device = /mobile|android|iphone|ipad/.test(userAgent) ? "mobile" : "desktop";
      }

      acc[device] = (acc[device] || 0) + 1;
      return acc;
    }, { mobile: 0, desktop: 0 });

    const travelMonthsMap = itinerariesForSeasonality.reduce<Record<string, number>>((acc, itinerary) => {
      if (!itinerary.startDate) return acc;
      const month = itinerary.startDate.toLocaleString("en-US", { month: "short" });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {});
    const travelMonths = this.monthLabels().map((month) => ({
      month,
      count: travelMonthsMap[month] || 0,
    }));

    const travelMonthSegmentsMap = itinerariesForSeasonality.reduce<Record<string, { local: number; foreign: number }>>((acc, itinerary) => {
      if (!itinerary.startDate) return acc;
      const month = itinerary.startDate.toLocaleString("en-US", { month: "short" });
      const country = itinerary.user?.profile?.country?.trim().toLowerCase() || "";
      const segment = country === "sri lanka" ? "local" : "foreign";

      if (!acc[month]) {
        acc[month] = { local: 0, foreign: 0 };
      }

      acc[month][segment] += 1;
      return acc;
    }, {});
    const travelMonthSegments = this.monthLabels().map((month) => ({
      month,
      local: travelMonthSegmentsMap[month]?.local || 0,
      foreign: travelMonthSegmentsMap[month]?.foreign || 0,
    }));

    const travelTimeMap = itinerariesForSeasonality.reduce<Record<string, number>>((acc, itinerary) => {
      if (!itinerary.startTime) return acc;
      const hour = Number(itinerary.startTime.split(":")[0]);
      if (Number.isNaN(hour)) return acc;
      const bucket = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
      acc[bucket] = (acc[bucket] || 0) + 1;
      return acc;
    }, { Morning: 0, Afternoon: 0, Evening: 0 });
    const travelTimes = ["Morning", "Afternoon", "Evening"].map((label) => ({
      label,
      count: travelTimeMap[label] || 0,
    }));

    const guideRegionMap = guidesWithRegions.reduce<Record<string, number>>((acc, guide) => {
      const region = guide.region?.name || "Unknown";
      acc[region] = (acc[region] || 0) + 1;
      return acc;
    }, {});
    const guidesByProvince = Object.entries(guideRegionMap)
      .sort((a, b) => b[1] - a[1])
      .map(([province, count]) => ({ province, count }));

    const guideDistrictMap = approvedGuideApplications.reduce<Record<string, number>>((acc, application) => {
      const areas = application.workingAreas?.length ? application.workingAreas : application.coverageArea.length ? application.coverageArea : [];
      areas.forEach((area) => {
        const key = area.trim();
        if (!key) return;
        acc[key] = (acc[key] || 0) + 1;
      });
      return acc;
    }, {});
    const guidesByDistrict = Object.entries(guideDistrictMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([district, count]) => ({ district, count }));

    const specializationMap = guidesWithRegions.reduce<Record<string, number>>((acc, guide) => {
      const areas = guide.specializationAreas?.length ? guide.specializationAreas : [guide.specialization?.trim() || "General"];
      areas.forEach((area) => {
        const specialization = area?.trim() || "General";
        acc[specialization] = (acc[specialization] || 0) + 1;
      });
      return acc;
    }, {});
    const guideSpecialization = Object.entries(specializationMap)
      .sort((a, b) => b[1] - a[1])
      .map(([specialization, count]) => ({ specialization, count }));

    const reviewSentiment = reviewsForSentiment.reduce(
      (acc, review) => {
        if (review.rating >= 4) acc.positive += 1;
        else if (review.rating <= 2) acc.negative += 1;
        else acc.neutral += 1;
        return acc;
      },
      { positive: 0, negative: 0, neutral: 0 },
    );

    const normalizedApplications = [
      GuideApplicationStatus.PENDING,
      GuideApplicationStatus.APPROVED,
      GuideApplicationStatus.REJECTED,
    ].map((status) => ({
      status,
      count: applicationByStatus.find((row) => row.status === status)?._count.id ?? 0,
    }));

    const tripCartUsage = {
      totalTripsCreated: totalItineraries,
      tripsWithItems: itinerariesWithItems,
      completionRate: totalItineraries > 0 ? Number(((itinerariesWithItems / totalItineraries) * 100).toFixed(1)) : 0,
      byStatus: cartUsage.map((item) => ({ status: item.status, count: item._count.id })),
    };

    const sortedTopPois = [...topPois].sort((a, b) => {
      const usageDiff = (b._count?.itineraryItems ?? 0) - (a._count?.itineraryItems ?? 0);
      if (usageDiff !== 0) return usageDiff;
      return a.title.localeCompare(b.title);
    });

    return {
      counts: { totalUsers, totalPois, totalItineraries, totalReviews, activeTrips, totalGuides, totalVisitEvents, localUsers, foreignUsers: Math.max(totalUsers - localUsers, 0) },
      recentUsers,
      topPois: sortedTopPois,
      mostAddedPlaces: sortedTopPois.map((poi) => ({
        id: poi.id,
        title: poi.title,
        usageCount: poi._count.itineraryItems,
      })),
      popularPaths: visitStats.map((row) => ({ path: row.path, count: row._count.id })),
      tripCartUsage,
      guideApplications: normalizedApplications,
      reviewsByStatus: reviewsByStatus.map(r => ({ status: r.status, count: r._count.id })),
      signupsByMonth,
      usersByCountry,
      deviceUsage: [
        { device: "Mobile", count: deviceUsage.mobile || 0 },
        { device: "Desktop", count: deviceUsage.desktop || 0 },
      ],
      uiUsage: [
        { device: "Mobile", count: uiUsageByPath.mobile || 0 },
        { device: "Desktop", count: uiUsageByPath.desktop || 0 },
      ],
      travelMonths,
      travelMonthSegments,
      travelTimes,
      guidesByProvince,
      guidesByDistrict,
      guideSpecialization,
      reviewSentiment,
    };
  }

  private monthLabels() {
    return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  }

  // ─── Users ───

  async listUsers(page = 1, limit = 20, search?: string, role?: string) {
    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { profile: { fullName: { contains: search, mode: 'insensitive' } } },
      ];
    }
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          role: true,
          createdAt: true,
          profile: { select: { fullName: true, country: true, travelStyle: true, interests: true } },
          _count: { select: { itineraries: true, reviews: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        itineraries: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { _count: { select: { items: true } } },
        },
        reviews: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...result } = user;
    return result;
  }

  async updateUserRole(userId: string, newRole: UserRole, currentUser: { id: string; role: UserRole }) {
    const targetUser = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!targetUser) throw new NotFoundException('User not found');

    // Prevent self-demotion for SUPERADMIN
    if (userId === currentUser.id && currentUser.role === UserRole.SUPERADMIN) {
      throw new ForbiddenException('SUPERADMIN cannot change their own role');
    }

    // Only SUPERADMIN can assign ADMIN or SUPERADMIN roles
    if ((newRole === UserRole.ADMIN || newRole === UserRole.SUPERADMIN) &&
      currentUser.role !== UserRole.SUPERADMIN) {
      throw new ForbiddenException('Only SUPERADMIN can assign ADMIN role');
    }

    // Only SUPERADMIN can modify ADMIN or SUPERADMIN users
    if ((targetUser.role === UserRole.ADMIN || targetUser.role === UserRole.SUPERADMIN) &&
      currentUser.role !== UserRole.SUPERADMIN) {
      throw new ForbiddenException('Only SUPERADMIN can modify ADMIN users');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
      select: { id: true, email: true, role: true },
    });
  }

  async deleteUser(userId: string, currentUser: { id: string; role: UserRole }) {
    const targetUser = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!targetUser) throw new NotFoundException('User not found');

    // Prevent self-deletion
    if (userId === currentUser.id) {
      throw new ForbiddenException('Cannot delete your own account');
    }

    // Only SUPERADMIN can delete ADMIN or SUPERADMIN users
    if ((targetUser.role === UserRole.ADMIN || targetUser.role === UserRole.SUPERADMIN) &&
      currentUser.role !== UserRole.SUPERADMIN) {
      throw new ForbiddenException('Only SUPERADMIN can delete ADMIN users');
    }

    await this.prisma.user.delete({ where: { id: userId } });
    return { deleted: true };
  }

  // ─── POIs ───

  async listPois(page = 1, limit = 20, search?: string, status?: string, categorySlug?: string) {
    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status) where.status = status;
    if (categorySlug) where.category = { slug: categorySlug };

    const [pois, total] = await Promise.all([
      this.prisma.pOI.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { slug: true, name: true } },
          region: { select: { slug: true, name: true } },
          tags: { include: { tag: { select: { slug: true, name: true } } } },
        },
      }),
      this.prisma.pOI.count({ where }),
    ]);

    return { pois, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getPoi(poiId: string) {
    const poi = await this.prisma.pOI.findUnique({
      where: { id: poiId },
      include: {
        category: true,
        region: true,
        tags: { include: { tag: true } },
        nearbyServices: { orderBy: { type: 'asc' } },
      },
    });
    if (!poi) throw new NotFoundException('POI not found');
    return poi;
  }

  async createPoi(data: any) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { tags: tagSlugs, categorySlug, regionSlug, categoryId: directCategoryId, slug: _slug, difficulty: _difficulty, name: _name, ...poiData } = data;

    let categoryId = directCategoryId;
    if (!categoryId && categorySlug) {
      const category = await this.prisma.category.findUnique({ where: { slug: categorySlug } });
      if (!category) throw new NotFoundException(`Category '${categorySlug}' not found`);
      categoryId = category.id;
    }
    if (!categoryId) {
      const firstCat = await this.prisma.category.findFirst();
      if (!firstCat) throw new NotFoundException('No categories exist');
      categoryId = firstCat.id;
    }

    let regionId: string | undefined;
    if (regionSlug) {
      const region = await this.prisma.region.findUnique({ where: { slug: regionSlug } });
      if (region) regionId = region.id;
    }
    if (!regionId) {
      const firstRegion = await this.prisma.region.findFirst();
      if (firstRegion) regionId = firstRegion.id;
    }

    const result = await this.prisma.pOI.create({
      data: {
        ...poiData,
        categoryId,
        regionId: regionId!,
        tags: tagSlugs?.length ? {
          create: await Promise.all(
            tagSlugs.map(async (slug: string) => {
              const tag = await this.prisma.tag.upsert({
                where: { slug },
                update: {},
                create: { slug, name: slug.charAt(0).toUpperCase() + slug.slice(1) },
              });
              return { tagId: tag.id };
            })
          ),
        } : undefined,
      },
      include: { category: true, tags: { include: { tag: true } } },
    });
    await this.invalidateContentCache();
    return result;
  }

  async updatePoi(poiId: string, data: any) {
    const existing = await this.prisma.pOI.findUnique({ where: { id: poiId } });
    if (!existing) throw new NotFoundException('POI not found');

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { tags: tagSlugs, categorySlug, regionSlug, categoryId, slug: _slug, difficulty: _difficulty, name: _name, ...poiData } = data;

    if (categoryId) {
      poiData.categoryId = categoryId;
    } else if (categorySlug) {
      const category = await this.prisma.category.findUnique({ where: { slug: categorySlug } });
      if (!category) throw new NotFoundException(`Category '${categorySlug}' not found`);
      poiData.categoryId = category.id;
    }

    if (regionSlug !== undefined) {
      if (regionSlug) {
        const region = await this.prisma.region.findUnique({ where: { slug: regionSlug } });
        if (region) poiData.regionId = region.id;
      } else {
        poiData.regionId = null;
      }
    }

    // Update tags if provided
    if (tagSlugs) {
      await this.prisma.pOITag.deleteMany({ where: { poiId } });
      for (const slug of tagSlugs) {
        const tag = await this.prisma.tag.upsert({
          where: { slug },
          update: {},
          create: { slug, name: slug.charAt(0).toUpperCase() + slug.slice(1) },
        });
        await this.prisma.pOITag.create({ data: { poiId, tagId: tag.id } });
      }
    }

    const result = await this.prisma.pOI.update({
      where: { id: poiId },
      data: poiData,
      include: { category: true, region: true, tags: { include: { tag: true } } },
    });

    const previousImages = this.collectImageUrls(existing.primaryImage, existing.images);
    const nextImages = this.collectImageUrls(result.primaryImage, result.images);
    await this.cloudinaryAssets.deleteRemovedImages(previousImages, nextImages);

    await this.invalidateContentCache();
    return result;
  }

  async deletePoi(poiId: string) {
    const existing = await this.prisma.pOI.findUnique({ where: { id: poiId } });
    if (!existing) throw new NotFoundException('POI not found');

    await this.prisma.nearbyService.deleteMany({ where: { poiId } });
    await this.prisma.pOITag.deleteMany({ where: { poiId } });
    await this.prisma.review.deleteMany({ where: { targetId: poiId } });
    await this.prisma.pOI.delete({ where: { id: poiId } });
    await this.cloudinaryAssets.deleteByUrls(this.collectImageUrls(existing.primaryImage, existing.images));
    await this.invalidateContentCache();
    return { deleted: true };
  }

  private collectImageUrls(primaryImage?: string | null, images: string[] = []): string[] {
    return [...new Set([primaryImage, ...images].filter((value): value is string => Boolean(value)))];
  }

  async togglePoiStatus(poiId: string) {
    const poi = await this.prisma.pOI.findUnique({ where: { id: poiId } });
    if (!poi) throw new NotFoundException('POI not found');
    const newStatus = poi.status === PublishStatus.PUBLISHED ? PublishStatus.DRAFT : PublishStatus.PUBLISHED;
    const result = await this.prisma.pOI.update({
      where: { id: poiId },
      data: { status: newStatus },
      select: { id: true, title: true, status: true },
    });
    await this.invalidateContentCache();
    return result;
  }

  // ─── Nearby Services ───

  async listNearbyServices(poiId: string) {
    return this.prisma.nearbyService.findMany({
      where: { poiId },
      orderBy: { type: 'asc' },
    });
  }

  async createNearbyService(poiId: string, data: any) {
    const poi = await this.prisma.pOI.findUnique({ where: { id: poiId } });
    if (!poi) throw new NotFoundException('POI not found');

    const { type, name, phone, distance, address, lat, lng } = data;
    const result = await this.prisma.nearbyService.create({
      data: { poiId, type, name, phone, distance, address, lat, lng },
    });
    await this.invalidateContentCache();
    return result;
  }

  async updateNearbyService(id: string, data: any) {
    const existing = await this.prisma.nearbyService.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Nearby service not found');

    const { type, name, phone, distance, address, lat, lng } = data;
    const result = await this.prisma.nearbyService.update({
      where: { id },
      data: { type, name, phone, distance, address, lat, lng },
    });
    await this.invalidateContentCache();
    return result;
  }

  async deleteNearbyService(id: string) {
    await this.prisma.nearbyService.delete({ where: { id } });
    await this.invalidateContentCache();
    return { deleted: true };
  }

  // ─── Reviews ───

  async listReviews(page = 1, limit = 20, status?: string) {
    const where: any = {};
    if (status) where.status = status;

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, profile: { select: { fullName: true } } } },
        },
      }),
      this.prisma.review.count({ where }),
    ]);

    return { reviews, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async moderateReview(reviewId: string, action: 'VISIBLE' | 'HIDDEN') {
    const result = await this.prisma.review.update({
      where: { id: reviewId },
      data: { status: action },
      include: { user: { select: { email: true } } },
    });
    await this.invalidateContentCache();
    return result;
  }

  async deleteReview(reviewId: string) {
    await this.prisma.review.delete({ where: { id: reviewId } });
    await this.invalidateContentCache();
    return { deleted: true };
  }

  // ─── Categories, Tags & Regions ───

  async listCategories() {
    return this.prisma.category.findMany({
      include: { _count: { select: { pois: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async listRegions() {
    return this.prisma.region.findMany({
      include: { _count: { select: { pois: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async listTags() {
    return this.prisma.tag.findMany({
      include: { _count: { select: { poiTags: true } } },
      orderBy: { name: 'asc' },
    });
  }

  // ─── Itineraries ───

  async listItineraries(page = 1, limit = 20) {
    const [itineraries, total] = await Promise.all([
      this.prisma.itinerary.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { email: true, profile: { select: { fullName: true } } } },
          _count: { select: { items: true } },
        },
      }),
      this.prisma.itinerary.count(),
    ]);

    return { itineraries, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  // ─── Essentials Content ───

  async listEmergencyContacts() {
    return this.prisma.emergencyContact.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async createEmergencyContact(dto: CreateEmergencyContactDto) {
    const result = await this.prisma.emergencyContact.create({ data: dto });
    await this.invalidateContentCache();
    return result;
  }

  async updateEmergencyContact(id: string, dto: UpdateEmergencyContactDto) {
    const existing = await this.prisma.emergencyContact.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Emergency contact not found');

    const result = await this.prisma.emergencyContact.update({
      where: { id },
      data: dto,
    });
    await this.invalidateContentCache();
    return result;
  }

  async deleteEmergencyContact(id: string) {
    const existing = await this.prisma.emergencyContact.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Emergency contact not found');

    await this.prisma.emergencyContact.delete({ where: { id } });
    await this.invalidateContentCache();
    return { deleted: true };
  }

  async listKeyLocations() {
    return this.prisma.keyLocation.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  async createKeyLocation(dto: CreateKeyLocationDto) {
    const result = await this.prisma.keyLocation.create({ data: dto });
    await this.invalidateContentCache();
    return result;
  }

  async updateKeyLocation(id: string, dto: UpdateKeyLocationDto) {
    const existing = await this.prisma.keyLocation.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Key location not found');

    const result = await this.prisma.keyLocation.update({
      where: { id },
      data: dto,
    });
    await this.invalidateContentCache();
    return result;
  }

  async deleteKeyLocation(id: string) {
    const existing = await this.prisma.keyLocation.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Key location not found');

    await this.prisma.keyLocation.delete({ where: { id } });
    await this.invalidateContentCache();
    return { deleted: true };
  }

  async listPhraseSets() {
    return this.prisma.phraseSet.findMany({
      include: {
        phrases: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async createPhraseSet(dto: CreatePhraseSetDto) {
    const result = await this.prisma.phraseSet.create({
      data: {
        name: dto.name,
        phrases: {
          create: dto.phrases,
        },
      },
      include: {
        phrases: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    await this.invalidateContentCache();
    return result;
  }

  async updatePhraseSet(id: string, dto: UpdatePhraseSetDto) {
    const existing = await this.prisma.phraseSet.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Phrase set not found');

    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.phrases !== undefined) {
      data.phrases = {
        deleteMany: {},
        create: dto.phrases,
      };
    }

    const result = await this.prisma.phraseSet.update({
      where: { id },
      data,
      include: {
        phrases: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    await this.invalidateContentCache();
    return result;
  }

  async deletePhraseSet(id: string) {
    const existing = await this.prisma.phraseSet.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Phrase set not found');

    await this.prisma.phraseSet.delete({ where: { id } });
    await this.invalidateContentCache();
    return { deleted: true };
  }

  // ─── System Stats ───

  async getSystemStats() {
    const [dbTables, poiCategories, userRoles, tripStatuses] = await Promise.all([
      // Table row counts
      Promise.all([
        this.prisma.user.count().then(c => ({ table: 'Users', count: c })),
        this.prisma.pOI.count().then(c => ({ table: 'POIs', count: c })),
        this.prisma.itinerary.count().then(c => ({ table: 'Itineraries', count: c })),
        this.prisma.itineraryItem.count().then(c => ({ table: 'Itinerary Items', count: c })),
        this.prisma.review.count().then(c => ({ table: 'Reviews', count: c })),
        this.prisma.category.count().then(c => ({ table: 'Categories', count: c })),
        this.prisma.tag.count().then(c => ({ table: 'Tags', count: c })),
        this.prisma.region.count().then(c => ({ table: 'Regions', count: c })),
        this.prisma.listing.count().then(c => ({ table: 'Listings', count: c })),
        this.prisma.tip.count().then(c => ({ table: 'Tips', count: c })),
        this.prisma.profile.count().then(c => ({ table: 'Profiles', count: c })),
        this.prisma.discoverContent.count().then(c => ({ table: 'Discover Content', count: c })),
      ]),
      // POIs by category
      this.prisma.pOI.groupBy({ by: ['categoryId'], _count: { id: true } }),
      // Users by role
      this.prisma.user.groupBy({ by: ['role'], _count: { id: true } }),
      // Trips by status
      this.prisma.itinerary.groupBy({ by: ['status'], _count: { id: true } }),
    ]);

    // Resolve category names
    const categories = await this.prisma.category.findMany({ select: { id: true, name: true } });
    const categoryMap = Object.fromEntries(categories.map(c => [c.id, c.name]));

    return {
      dbTables,
      poiCategories: poiCategories.map(pc => ({
        category: categoryMap[pc.categoryId] || pc.categoryId,
        count: pc._count.id,
      })),
      userRoles: userRoles.map(r => ({ role: r.role, count: r._count.id })),
      tripStatuses: tripStatuses.map(s => ({ status: s.status, count: s._count.id })),
    };
  }
}
