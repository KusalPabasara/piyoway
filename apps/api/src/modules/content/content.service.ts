import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, PublishStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { PaginationQueryDto } from "./dto/pagination-query.dto";
import { PoiListQueryDto } from "./dto/poi-list-query.dto";

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) { }

  async listRegions() {
    return this.prisma.region.findMany({
      where: { status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        status: true
      },
      orderBy: { name: "asc" }
    });
  }

  async listPoisByRegion(regionSlug: string, query: PoiListQueryDto) {
    const region = await this.prisma.region.findFirst({
      where: { slug: regionSlug, status: PublishStatus.PUBLISHED },
      select: { id: true, slug: true, name: true }
    });

    if (!region) {
      throw new NotFoundException("Region not found");
    }

    const where: Prisma.POIWhereInput = {
      regionId: region.id,
      status: PublishStatus.PUBLISHED,
      ...(query.category
        ? {
          category: {
            slug: query.category
          }
        }
        : {}),
      ...(query.q
        ? {
          OR: [
            { title: { contains: query.q, mode: "insensitive" } },
            { shortDesc: { contains: query.q, mode: "insensitive" } }
          ]
        }
        : {})
    };

    const skip = (query.page - 1) * query.limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.pOI.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { title: "asc" },
        select: {
          id: true,
          title: true,
          shortDesc: true,
          bestTime: true,
          durationMin: true,
          priceLevel: true,
          warnings: true,
          equipment: true,
          category: {
            select: {
              slug: true,
              name: true
            }
          }
        }
      }),
      this.prisma.pOI.count({ where })
    ]);

    return {
      region,
      items,
      page: query.page,
      limit: query.limit,
      total
    };
  }

  async listAllPois(query?: { category?: string; highlighted?: boolean; district?: string; page?: number; limit?: number }) {
    const page = query?.page ?? 1;
    const limit = Math.min(query?.limit ?? 200, 500);
    const skip = (page - 1) * limit;

    const where: Prisma.POIWhereInput = {
      status: PublishStatus.PUBLISHED,
      // Exclude discover content items — they belong to the Discover page, not Explore
      discoverCategory: null,
    };
    if (query?.category) {
      where.category = { slug: query.category };
    }
    if (query?.highlighted) {
      where.highlighted = true;
    }
    if (query?.district) {
      where.district = { contains: query.district, mode: 'insensitive' };
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.pOI.findMany({
        where,
        skip,
        take: limit,
        orderBy: { title: "asc" },
        select: {
          id: true,
          title: true,
          subtitle: true,
          shortDesc: true,
          description: true,
          bestTime: true,
          durationMin: true,
          warnings: true,
          equipment: true,
          priceLevel: true,
          lat: true,
          lng: true,
          images: true,
          rating: true,
          district: true,
          scams: true,
          highlights: true,
          tips: true,
          duration: true,
          price: true,
          location: true,
          highlighted: true,
          hotels: true,
          restaurants: true,
          transportNotes: true,
          challenges: true,
          category: { select: { slug: true, name: true } },
          region: { select: { slug: true, name: true } },
          tags: { include: { tag: { select: { slug: true, name: true } } } },
        },
      }),
      this.prisma.pOI.count({ where }),
    ]);

    return { items, page, limit, total };
  }

  async getPoiById(poiId: string) {
    const poi = await this.prisma.pOI.findFirst({
      where: { id: poiId, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        title: true,
        subtitle: true,
        shortDesc: true,
        description: true,
        bestTime: true,
        durationMin: true,
        warnings: true,
        equipment: true,
        priceLevel: true,
        lat: true,
        lng: true,
        images: true,
        rating: true,
        district: true,
        scams: true,
        highlights: true,
        tips: true,
        duration: true,
        price: true,
        location: true,
        highlighted: true,
        hotels: true,
        restaurants: true,
        transportNotes: true,
        challenges: true,
        region: { select: { id: true, slug: true, name: true } },
        category: { select: { slug: true, name: true } },
        tags: { include: { tag: { select: { slug: true, name: true } } } },
        nearbyServices: {
          orderBy: { type: "asc" },
          select: {
            id: true,
            type: true,
            name: true,
            phone: true,
            distance: true,
            address: true,
            lat: true,
            lng: true,
          },
        },
      },
    });

    if (!poi) {
      throw new NotFoundException("POI not found");
    }

    return poi;
  }

  async listTipsByRegion(regionSlug: string, query: PaginationQueryDto) {
    const region = await this.ensurePublishedRegion(regionSlug);
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.tip.findMany({
        where: { regionId: region.id, status: PublishStatus.PUBLISHED },
        skip,
        take: query.limit,
        orderBy: [{ type: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          type: true,
          title: true,
          content: true,
          createdAt: true
        }
      }),
      this.prisma.tip.count({ where: { regionId: region.id, status: PublishStatus.PUBLISHED } })
    ]);

    return { region, items, page: query.page, limit: query.limit, total };
  }

  async listFoodsByRegion(regionSlug: string, query: PaginationQueryDto) {
    const region = await this.ensurePublishedRegion(regionSlug);
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.foodItem.findMany({
        where: { regionId: region.id, status: PublishStatus.PUBLISHED },
        skip,
        take: query.limit,
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          createdAt: true
        }
      }),
      this.prisma.foodItem.count({ where: { regionId: region.id, status: PublishStatus.PUBLISHED } })
    ]);

    return { region, items, page: query.page, limit: query.limit, total };
  }

  async listEventsByRegion(regionSlug: string, query: PaginationQueryDto) {
    const region = await this.ensurePublishedRegion(regionSlug);
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.event.findMany({
        where: { regionId: region.id, status: PublishStatus.PUBLISHED },
        skip,
        take: query.limit,
        orderBy: [{ startDate: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          name: true,
          description: true,
          startDate: true,
          endDate: true,
          createdAt: true
        }
      }),
      this.prisma.event.count({ where: { regionId: region.id, status: PublishStatus.PUBLISHED } })
    ]);

    return { region, items, page: query.page, limit: query.limit, total };
  }

  private async ensurePublishedRegion(regionSlug: string) {
    const region = await this.prisma.region.findFirst({
      where: { slug: regionSlug, status: PublishStatus.PUBLISHED },
      select: { id: true, slug: true, name: true }
    });

    if (!region) {
      throw new NotFoundException("Region not found");
    }

    return region;
  }

  async listNearbyServices(poiId: string) {
    return this.prisma.nearbyService.findMany({
      where: { poiId },
      orderBy: { type: "asc" },
      select: {
        id: true,
        type: true,
        name: true,
        phone: true,
        distance: true,
        address: true,
        lat: true,
        lng: true,
      },
    });
  }
}
