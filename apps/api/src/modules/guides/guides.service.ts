import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { GuideApplicationStatus, ListingType, PublishStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateGuideApplicationDto } from "./dto/create-guide-application.dto";
import { ListGuideApplicationsDto } from "./dto/list-guide-applications.dto";
import { ReviewGuideApplicationDto } from "./dto/review-guide-application.dto";
import { UpsertGuideDto } from "./dto/upsert-guide.dto";
import { ListAdminGuidesDto } from "./dto/list-admin-guides.dto";

@Injectable()
export class GuidesService {
  constructor(private readonly prisma: PrismaService) {}

  async submitApplication(dto: CreateGuideApplicationDto) {
    const languages = this.normalizeStringList(dto.languages);
    const coverageArea = this.normalizeStringList(dto.coverageArea);
    const certifications = this.normalizeStringList(dto.certifications ?? []);

    if (languages.length === 0) {
      throw new BadRequestException("At least one language is required");
    }

    if (coverageArea.length === 0) {
      throw new BadRequestException("At least one coverage area is required");
    }

    const pending = await this.prisma.guideApplication.findFirst({
      where: {
        email: dto.email,
        status: GuideApplicationStatus.PENDING,
      },
      select: { id: true },
    });

    if (pending) {
      throw new BadRequestException("A pending application already exists for this email");
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });

    return this.prisma.guideApplication.create({
      data: {
        userId: existingUser?.id,
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        languages,
        certifications,
        coverageArea,
        pricingInfo: dto.pricingInfo,
        bio: dto.bio,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async listApplications(query: ListGuideApplicationsDto) {
    const where = query.status ? { status: query.status } : {};
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.guideApplication.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.guideApplication.count({ where }),
    ]);

    return {
      items,
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async reviewApplication(applicationId: string, dto: ReviewGuideApplicationDto, reviewerEmail: string) {
    if (dto.status === GuideApplicationStatus.PENDING) {
      throw new BadRequestException("Review status must be APPROVED or REJECTED");
    }

    const existing = await this.prisma.guideApplication.findUnique({ where: { id: applicationId } });
    if (!existing) {
      throw new NotFoundException("Guide application not found");
    }
    if (existing.status !== GuideApplicationStatus.PENDING) {
      throw new BadRequestException("Guide application has already been reviewed");
    }

    return this.prisma.guideApplication.update({
      where: { id: applicationId },
      data: {
        status: dto.status,
        adminNotes: dto.adminNotes,
        reviewedBy: reviewerEmail,
        reviewedAt: new Date(),
      },
    });
  }

  async listGuides(query: ListAdminGuidesDto) {
    const skip = (query.page - 1) * query.limit;
    const where = {
      type: ListingType.GUIDE,
      ...(query.status ? { status: query.status } : {}),
      ...(query.regionSlug ? { region: { slug: query.regionSlug } } : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.listing.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: "desc" },
        include: {
          region: { select: { id: true, slug: true, name: true } },
        },
      }),
      this.prisma.listing.count({ where }),
    ]);

    return {
      items,
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async createGuide(dto: UpsertGuideDto) {
    const regionId = await this.resolveRegionId(dto.regionSlug);

    return this.prisma.listing.create({
      data: {
        regionId,
        type: ListingType.GUIDE,
        name: dto.name,
        description: dto.description,
        image: dto.image,
        languages: dto.languages ?? [],
        specialization: dto.specialization,
        experience: dto.experience,
        rating: dto.rating,
        contact: dto.contact,
        pricingRange: dto.pricingRange,
        status: dto.status ?? PublishStatus.DRAFT,
      },
      include: {
        region: { select: { id: true, slug: true, name: true } },
      },
    });
  }

  async updateGuide(guideId: string, dto: UpsertGuideDto) {
    const existing = await this.prisma.listing.findFirst({
      where: { id: guideId, type: ListingType.GUIDE },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException("Guide not found");
    }

    const regionId = dto.regionSlug ? await this.resolveRegionId(dto.regionSlug) : undefined;

    return this.prisma.listing.update({
      where: { id: guideId },
      data: {
        ...(regionId ? { regionId } : {}),
        name: dto.name,
        description: dto.description,
        image: dto.image,
        languages: dto.languages ?? [],
        specialization: dto.specialization,
        experience: dto.experience,
        rating: dto.rating,
        contact: dto.contact,
        pricingRange: dto.pricingRange,
        ...(dto.status ? { status: dto.status } : {}),
      },
      include: {
        region: { select: { id: true, slug: true, name: true } },
      },
    });
  }

  async deleteGuide(guideId: string) {
    const existing = await this.prisma.listing.findFirst({
      where: { id: guideId, type: ListingType.GUIDE },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException("Guide not found");
    }

    await this.prisma.listing.delete({ where: { id: guideId } });
    return { deleted: true };
  }

  async setGuideStatus(guideId: string, status: PublishStatus) {
    const existing = await this.prisma.listing.findFirst({
      where: { id: guideId, type: ListingType.GUIDE },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException("Guide not found");
    }

    return this.prisma.listing.update({
      where: { id: guideId },
      data: { status },
      select: { id: true, status: true },
    });
  }

  private async resolveRegionId(regionSlug?: string): Promise<string> {
    if (regionSlug) {
      const region = await this.prisma.region.findUnique({ where: { slug: regionSlug }, select: { id: true } });
      if (!region) {
        throw new NotFoundException(`Region '${regionSlug}' not found`);
      }
      return region.id;
    }

    const galle = await this.prisma.region.findUnique({ where: { slug: "galle" }, select: { id: true } });
    if (galle) {
      return galle.id;
    }

    const fallback = await this.prisma.region.findFirst({ select: { id: true } });
    if (!fallback) {
      throw new NotFoundException("No region available for guide creation");
    }

    return fallback.id;
  }

  private normalizeStringList(values: string[]): string[] {
    return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
  }
}
