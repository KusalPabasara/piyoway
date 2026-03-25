import { Injectable, NotFoundException } from "@nestjs/common";
import { ListingType, PublishStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) { }

  async listByRegion(regionSlug: string, query: { type?: ListingType; page: number; limit: number }) {
    const region = await this.prisma.region.findFirst({
      where: { slug: regionSlug, status: PublishStatus.PUBLISHED },
      select: { id: true, slug: true, name: true }
    });

    if (!region) {
      throw new NotFoundException("Region not found");
    }

    const skip = (query.page - 1) * query.limit;
    const where = {
      regionId: region.id,
      status: PublishStatus.PUBLISHED,
      ...(query.type ? { type: query.type } : {})
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.listing.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: [{ type: "asc" }, { name: "asc" }],
        select: {
          id: true,
          type: true,
          name: true,
          image: true,
          languages: true,
          specialization: true,
          specializationAreas: true,
          workingAreas: true,
          islandWide: true,
          experience: true,
          experienceStartYear: true,
          rating: true,
          email: true,
          phone: true,
          whatsapp: true,
          contactPreference: true,
          contact: true,
          bio: true,
          pricingAmount: true,
          pricingCurrency: true,
          pricingUnit: true,
          pricingRange: true,
          description: true
        }
      }),
      this.prisma.listing.count({ where })
    ]);

    return {
      region,
      items,
      page: query.page,
      limit: query.limit,
      total
    };
  }

  async getById(id: string) {
    const listing = await this.prisma.listing.findFirst({
      where: { id, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        type: true,
        name: true,
        image: true,
        languages: true,
        specialization: true,
        specializationAreas: true,
        workingAreas: true,
        islandWide: true,
        experience: true,
        experienceStartYear: true,
        rating: true,
        email: true,
        phone: true,
        whatsapp: true,
        contactPreference: true,
        contact: true,
        bio: true,
        pricingAmount: true,
        pricingCurrency: true,
        pricingUnit: true,
        pricingRange: true,
        description: true,
        region: {
          select: {
            id: true,
            slug: true,
            name: true
          }
        }
      }
    });

    if (!listing) {
      throw new NotFoundException("Listing not found");
    }

    return listing;
  }
}
