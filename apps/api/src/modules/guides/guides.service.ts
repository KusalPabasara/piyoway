import { BadRequestException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { GuideApplicationStatus, GuideRequestStatus, GuideRequestType, ListingType, Prisma, PublishStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateGuideApplicationDto } from "./dto/create-guide-application.dto";
import { ListGuideApplicationsDto } from "./dto/list-guide-applications.dto";
import { ReviewGuideApplicationDto } from "./dto/review-guide-application.dto";
import { UpsertGuideDto } from "./dto/upsert-guide.dto";
import { ListAdminGuidesDto } from "./dto/list-admin-guides.dto";
import { CreateGuideRequestDto } from "./dto/create-guide-request.dto";
import { ListGuideRequestsDto } from "./dto/list-guide-requests.dto";
import { ReviewGuideRequestDto } from "./dto/review-guide-request.dto";

@Injectable()
export class GuidesService {
  private readonly logger = new Logger(GuidesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async submitApplication(dto: CreateGuideApplicationDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });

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

    return this.prisma.guideApplication.create({
      data: {
        userId: user?.id,
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        whatsapp: dto.whatsapp,
        languages: this.cleanList(dto.languages),
        certifications: dto.certifications ?? [],
        specializationAreas: this.cleanList(dto.specializationAreas),
        workingAreas: this.cleanList(dto.workingAreas),
        islandWide: dto.islandWide ?? false,
        coverageArea: this.cleanList(dto.coverageArea),
        experienceStartYear: dto.experienceStartYear,
        profileImage: dto.profileImage,
        preferredContact: dto.preferredContact,
        pricingAmount: dto.pricingAmount,
        pricingCurrency: dto.pricingCurrency ?? "USD",
        pricingUnit: dto.pricingUnit ?? "day",
        pricingInfo: dto.pricingInfo || this.formatPricing(dto.pricingAmount, dto.pricingCurrency, dto.pricingUnit),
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
    let items: any[] = [];
    let total = 0;

    try {
      [items, total] = await this.prisma.$transaction([
        this.prisma.guideApplication.findMany({
          where,
          skip,
          take: query.limit,
          orderBy: { createdAt: "desc" },
        }),
        this.prisma.guideApplication.count({ where }),
      ]);
    } catch (error) {
      if (!this.isLegacyGuideSchemaError(error)) throw error;
      this.logger.warn("Guide application extended fields are unavailable; using legacy application query fallback");
      try {
        const [legacyItems, legacyTotal] = await this.prisma.$transaction([
          this.prisma.guideApplication.findMany({
            where,
            skip,
            take: query.limit,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              languages: true,
              certifications: true,
              coverageArea: true,
              pricingInfo: true,
              bio: true,
              status: true,
              adminNotes: true,
              reviewedBy: true,
              reviewedAt: true,
              createdAt: true,
            },
          }),
          this.prisma.guideApplication.count({ where }),
        ]);
        items = legacyItems.map((item) => ({
          ...item,
          whatsapp: undefined,
          specializationAreas: [],
          workingAreas: item.coverageArea || [],
          islandWide: false,
          experienceStartYear: undefined,
          profileImage: undefined,
          preferredContact: undefined,
          pricingAmount: undefined,
          pricingCurrency: "USD",
          pricingUnit: "day",
        }));
        total = legacyTotal;
      } catch (legacyError) {
        if (!this.isLegacyGuideSchemaError(legacyError)) throw legacyError;
        this.logger.warn("Guide application table is unavailable; returning empty application list");
        items = [];
        total = 0;
      }
    }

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
      throw new BadRequestException("Only pending applications can be reviewed");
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

    let items: any[] = [];
    let total = 0;

    try {
      [items, total] = await this.prisma.$transaction([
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
    } catch (error) {
      if (!this.isLegacyGuideSchemaError(error)) throw error;
      this.logger.warn("Guide listing extended fields are unavailable; using legacy listing query fallback");
      const [legacyItems, legacyTotal] = await this.prisma.$transaction([
        this.prisma.listing.findMany({
          where,
          skip,
          take: query.limit,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            name: true,
            description: true,
            image: true,
            languages: true,
            specialization: true,
            experience: true,
            rating: true,
            contact: true,
            pricingRange: true,
            status: true,
            region: { select: { id: true, slug: true, name: true } },
          },
        }),
        this.prisma.listing.count({ where }),
      ]);
      items = legacyItems.map((item) => ({
        ...item,
        specializationAreas: item.specialization ? [item.specialization] : [],
        workingAreas: [],
        islandWide: false,
        experienceStartYear: undefined,
        email: undefined,
        phone: undefined,
        whatsapp: undefined,
        contactPreference: undefined,
        bio: item.description,
        pricingAmount: undefined,
        pricingCurrency: "USD",
        pricingUnit: "day",
      }));
      total = legacyTotal;
    }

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
        specializationAreas: dto.specializationAreas ?? [],
        workingAreas: dto.workingAreas ?? [],
        islandWide: dto.islandWide ?? false,
        experience: dto.experience,
        experienceStartYear: dto.experienceStartYear,
        rating: dto.rating,
        email: dto.email,
        phone: dto.phone,
        whatsapp: dto.whatsapp,
        contactPreference: dto.contactPreference,
        contact: dto.contact,
        bio: dto.bio,
        pricingAmount: dto.pricingAmount,
        pricingCurrency: dto.pricingCurrency ?? "USD",
        pricingUnit: dto.pricingUnit ?? "day",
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
        specializationAreas: dto.specializationAreas ?? [],
        workingAreas: dto.workingAreas ?? [],
        islandWide: dto.islandWide ?? false,
        experience: dto.experience,
        experienceStartYear: dto.experienceStartYear,
        rating: dto.rating,
        email: dto.email,
        phone: dto.phone,
        whatsapp: dto.whatsapp,
        contactPreference: dto.contactPreference,
        contact: dto.contact,
        bio: dto.bio,
        pricingAmount: dto.pricingAmount,
        pricingCurrency: dto.pricingCurrency ?? "USD",
        pricingUnit: dto.pricingUnit ?? "day",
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

  async getMyGuideProfile(currentUser: { id: string; email: string }) {
    const [application, guide, requests] = await Promise.all([
      this.prisma.guideApplication.findFirst({
        where: {
          OR: [{ userId: currentUser.id }, { email: currentUser.email }],
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.listing.findFirst({
        where: {
          type: ListingType.GUIDE,
          OR: [{ email: currentUser.email }, { contact: currentUser.email }],
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.guideManagementRequest.findMany({
        where: { userId: currentUser.id },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    return { application, guide, requests };
  }

  async createGuideRequest(currentUser: { id: string; email: string }, dto: CreateGuideRequestDto) {
    const context = await this.getGuideContext(currentUser);

    if (dto.type === GuideRequestType.UNSIGN) {
      const existingPending = await this.prisma.guideManagementRequest.findFirst({
        where: {
          userId: currentUser.id,
          type: GuideRequestType.UNSIGN,
          status: GuideRequestStatus.PENDING,
        },
        select: { id: true },
      });

      if (existingPending) {
        throw new BadRequestException("A pending unsign request already exists");
      }
    }

    const payload = this.buildGuideRequestPayload(dto, context);

    return this.prisma.guideManagementRequest.create({
      data: {
        userId: currentUser.id,
        guideId: context.guide?.id,
        type: dto.type,
        subject: dto.subject,
        reason: dto.reason,
        message: dto.message,
        payload,
      },
    });
  }

  async cancelGuideRequest(currentUser: { id: string }, requestId: string) {
    const request = await this.prisma.guideManagementRequest.findFirst({
      where: { id: requestId, userId: currentUser.id },
    });

    if (!request) {
      throw new NotFoundException("Guide request not found");
    }
    if (request.status !== GuideRequestStatus.PENDING) {
      throw new BadRequestException("Only pending requests can be cancelled");
    }

    return this.prisma.guideManagementRequest.update({
      where: { id: requestId },
      data: { status: GuideRequestStatus.CANCELLED },
    });
  }

  async listGuideRequests(query: ListGuideRequestsDto) {
    const where = {
      ...(query.type ? { type: query.type } : {}),
      ...(query.status ? { status: query.status } : {}),
    };
    const skip = (query.page - 1) * query.limit;

    let items: any[] = [];
    let total = 0;

    try {
      [items, total] = await this.prisma.$transaction([
        this.prisma.guideManagementRequest.findMany({
          where,
          skip,
          take: query.limit,
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { id: true, email: true } },
            guide: { select: { id: true, name: true, status: true } },
          },
        }),
        this.prisma.guideManagementRequest.count({ where }),
      ]);
    } catch (error) {
      if (!this.isLegacyGuideSchemaError(error)) throw error;
      this.logger.warn("Guide management request table is unavailable; returning empty request list");
      items = [];
      total = 0;
    }

    return {
      items,
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async reviewGuideRequest(requestId: string, dto: ReviewGuideRequestDto, reviewerEmail: string) {
    const request = await this.prisma.guideManagementRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) {
      throw new NotFoundException("Guide request not found");
    }
    if (request.status !== GuideRequestStatus.PENDING) {
      throw new BadRequestException("Only pending guide requests can be reviewed");
    }

    const updated = await this.prisma.guideManagementRequest.update({
      where: { id: requestId },
      data: {
        status: dto.status,
        adminNotes: dto.adminNotes,
        reviewedBy: reviewerEmail,
        reviewedAt: new Date(),
      },
    });

    if (dto.status === GuideRequestStatus.APPROVED) {
      await this.applyApprovedGuideRequest(updated);
    }

    return updated;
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

  private cleanList(values?: string[]) {
    return (values || []).map((value) => value.trim()).filter(Boolean);
  }

  private formatPricing(amount?: number, currency?: string, unit?: string) {
    if (!amount) return undefined;
    return `${currency || "USD"} ${amount}/${unit || "day"}`;
  }

  private isLegacyGuideSchemaError(error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return error.code === "P2021" || error.code === "P2022";
    }
    if (error instanceof Prisma.PrismaClientValidationError) {
      return error.message.includes("Unknown field") || error.message.includes("does not exist");
    }
    return false;
  }

  private async getGuideContext(currentUser: { id: string; email: string }) {
    const [application, guide] = await Promise.all([
      this.prisma.guideApplication.findFirst({
        where: {
          OR: [{ userId: currentUser.id }, { email: currentUser.email }],
          status: GuideApplicationStatus.APPROVED,
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.listing.findFirst({
        where: {
          type: ListingType.GUIDE,
          OR: [{ email: currentUser.email }, { contact: currentUser.email }],
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    if (!application && !guide) {
      throw new BadRequestException("Only approved guides can manage guide requests");
    }

    return { application, guide };
  }

  private buildGuideRequestPayload(dto: CreateGuideRequestDto, context: { application: any; guide: any }) {
    return {
      fullName: dto.fullName,
      bio: dto.bio,
      specializationAreas: this.cleanList(dto.specializationAreas),
      workingAreas: this.cleanList(dto.workingAreas),
      islandWide: dto.islandWide,
      experienceStartYear: dto.experienceStartYear,
      image: dto.image,
      languages: this.cleanList(dto.languages),
      email: dto.email,
      phone: dto.phone,
      whatsapp: dto.whatsapp,
      contactPreference: dto.contactPreference,
      pricingAmount: dto.pricingAmount,
      pricingCurrency: dto.pricingCurrency ?? "USD",
      pricingUnit: dto.pricingUnit ?? "day",
      currentGuideId: context.guide?.id,
      currentApplicationId: context.application?.id,
    };
  }

  private async applyApprovedGuideRequest(request: {
    id: string;
    type: GuideRequestType;
    guideId: string | null;
    payload: any;
    userId: string;
  }) {
    if (request.type === GuideRequestType.SUPPORT) {
      return;
    }

    if (request.type === GuideRequestType.UNSIGN && request.guideId) {
      await this.prisma.listing.update({
        where: { id: request.guideId },
        data: { status: PublishStatus.DRAFT },
      });
      return;
    }

    if (request.type === GuideRequestType.PROFILE_UPDATE) {
      const payload = (request.payload || {}) as Record<string, any>;
      const guideId = request.guideId;

      if (guideId) {
        await this.prisma.listing.update({
          where: { id: guideId },
          data: {
            ...(payload.fullName ? { name: payload.fullName } : {}),
            ...(payload.bio ? { bio: payload.bio, description: payload.bio } : {}),
            ...(payload.image ? { image: payload.image } : {}),
            ...(payload.languages?.length ? { languages: payload.languages } : {}),
            ...(payload.specializationAreas?.length ? {
              specializationAreas: payload.specializationAreas,
              specialization: payload.specializationAreas.join(", "),
            } : {}),
            ...(payload.workingAreas ? { workingAreas: payload.workingAreas } : {}),
            ...(typeof payload.islandWide === "boolean" ? { islandWide: payload.islandWide } : {}),
            ...(payload.experienceStartYear ? {
              experienceStartYear: payload.experienceStartYear,
              experience: `${new Date().getFullYear() - Number(payload.experienceStartYear)} years`,
            } : {}),
            ...(payload.email ? { email: payload.email } : {}),
            ...(payload.phone ? { phone: payload.phone } : {}),
            ...(payload.whatsapp ? { whatsapp: payload.whatsapp } : {}),
            ...(payload.contactPreference ? { contactPreference: payload.contactPreference } : {}),
            ...(payload.pricingAmount ? {
              pricingAmount: payload.pricingAmount,
              pricingCurrency: payload.pricingCurrency || "USD",
              pricingUnit: payload.pricingUnit || "day",
              pricingRange: this.formatPricing(payload.pricingAmount, payload.pricingCurrency, payload.pricingUnit),
            } : {}),
          },
        });
      }

      const applicationId = payload.currentApplicationId as string | undefined;
      if (applicationId) {
        await this.prisma.guideApplication.update({
          where: { id: applicationId },
          data: {
            ...(payload.fullName ? { fullName: payload.fullName } : {}),
            ...(payload.bio ? { bio: payload.bio } : {}),
            ...(payload.image ? { profileImage: payload.image } : {}),
            ...(payload.languages?.length ? { languages: payload.languages } : {}),
            ...(payload.specializationAreas ? { specializationAreas: payload.specializationAreas } : {}),
            ...(payload.workingAreas ? { workingAreas: payload.workingAreas, coverageArea: payload.workingAreas } : {}),
            ...(typeof payload.islandWide === "boolean" ? { islandWide: payload.islandWide } : {}),
            ...(payload.experienceStartYear ? { experienceStartYear: payload.experienceStartYear } : {}),
            ...(payload.email ? { email: payload.email } : {}),
            ...(payload.phone ? { phone: payload.phone } : {}),
            ...(payload.whatsapp ? { whatsapp: payload.whatsapp } : {}),
            ...(payload.contactPreference ? { preferredContact: payload.contactPreference } : {}),
            ...(payload.pricingAmount ? {
              pricingAmount: payload.pricingAmount,
              pricingCurrency: payload.pricingCurrency || "USD",
              pricingUnit: payload.pricingUnit || "day",
              pricingInfo: this.formatPricing(payload.pricingAmount, payload.pricingCurrency, payload.pricingUnit),
            } : {}),
          },
        });
      }
    }
  }
}
