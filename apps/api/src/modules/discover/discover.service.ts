import { Injectable, NotFoundException } from "@nestjs/common";
import { DiscoverCategory, Prisma, PublishStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { ListDiscoverItemsDto } from "./dto/list-discover-items.dto";
import { UpsertDiscoverItemDto } from "./dto/upsert-discover-item.dto";

@Injectable()
export class DiscoverService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublic(query: ListDiscoverItemsDto) {
    return this.listItems({
      ...query,
      status: PublishStatus.PUBLISHED,
    });
  }

  async getPublicBySlug(slug: string) {
    const item = await this.prisma.discoverItem.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
    });

    if (!item) {
      throw new NotFoundException("Discover item not found");
    }

    return this.toResponse(item);
  }

  async listAdmin(query: ListDiscoverItemsDto) {
    return this.listItems(query);
  }

  async getAdminById(id: string) {
    const item = await this.prisma.discoverItem.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException("Discover item not found");
    }

    return this.toResponse(item);
  }

  async getAdminBySlug(slug: string) {
    const item = await this.prisma.discoverItem.findFirst({
      where: { slug },
    });

    if (!item) {
      throw new NotFoundException("Discover item not found");
    }

    return this.toResponse(item);
  }

  async create(dto: UpsertDiscoverItemDto) {
    const item = await this.prisma.discoverItem.create({
      data: this.toCreateData(dto),
    });

    return this.toResponse(item);
  }

  async update(id: string, dto: UpsertDiscoverItemDto) {
    await this.ensureExists(id);

    const item = await this.prisma.discoverItem.update({
      where: { id },
      data: this.toUpdateData(dto),
    });

    return this.toResponse(item);
  }

  async delete(id: string) {
    await this.ensureExists(id);
    await this.prisma.discoverItem.delete({ where: { id } });
    return { deleted: true };
  }

  async setStatus(id: string, status: PublishStatus) {
    await this.ensureExists(id);
    const item = await this.prisma.discoverItem.update({
      where: { id },
      data: { status },
    });
    return this.toResponse(item);
  }

  private async listItems(query: ListDiscoverItemsDto) {
    const where = this.buildWhere(query);
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.discoverItem.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: [
          { highlighted: "desc" },
          { createdAt: "desc" },
        ],
      }),
      this.prisma.discoverItem.count({ where }),
    ]);

    return {
      items: items.map((item) => this.toResponse(item)),
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  private buildWhere(query: ListDiscoverItemsDto): Prisma.DiscoverItemWhereInput {
    const where: Prisma.DiscoverItemWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.category) {
      where.category = query.category;
    }

    if (typeof query.highlighted === "boolean") {
      where.highlighted = query.highlighted;
    }

    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: "insensitive" } },
        { subtitle: { contains: query.q, mode: "insensitive" } },
        { shortDescription: { contains: query.q, mode: "insensitive" } },
        { location: { contains: query.q, mode: "insensitive" } },
        { district: { contains: query.q, mode: "insensitive" } },
      ];
    }

    return where;
  }

  private toCreateData(dto: UpsertDiscoverItemDto): Prisma.DiscoverItemCreateInput {
    return {
      slug: dto.slug,
      category: dto.category,
      title: dto.title,
      subtitle: dto.subtitle,
      image: dto.image,
      shortDescription: dto.shortDescription,
      longDescription: dto.longDescription,
      highlights: this.normalizeStringList(dto.highlights ?? []),
      tips: this.normalizeStringList(dto.tips ?? []),
      warnings: this.normalizeStringList(dto.warnings ?? []),
      location: dto.location,
      bestTime: dto.bestTime,
      tags: this.normalizeStringList(dto.tags ?? []),
      spiceLevel: dto.spiceLevel,
      regionLabel: dto.regionLabel,
      dateLabel: dto.dateLabel,
      monthLabel: dto.monthLabel,
      lat: dto.lat,
      lng: dto.lng,
      district: dto.district,
      price: dto.price,
      rating: dto.rating,
      duration: dto.duration,
      transportModes: dto.transportModes ?? [],
      transportTips: this.normalizeStringList(dto.transportTips ?? []),
      gettingThere: dto.gettingThere,
      recommendations: dto.recommendations as Prisma.InputJsonValue | undefined,
      nearbyPlaces: dto.nearbyPlaces as Prisma.InputJsonValue | undefined,
      safety: dto.safety,
      highlighted: dto.highlighted ?? false,
      status: dto.status ?? PublishStatus.DRAFT,
    };
  }

  private toUpdateData(dto: UpsertDiscoverItemDto): Prisma.DiscoverItemUpdateInput {
    return this.toCreateData(dto);
  }

  private async ensureExists(id: string) {
    const item = await this.prisma.discoverItem.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!item) {
      throw new NotFoundException("Discover item not found");
    }
  }

  private toResponse(item: {
    id: string;
    regionId: string | null;
    slug: string;
    category: DiscoverCategory;
    title: string;
    subtitle: string | null;
    image: string;
    shortDescription: string;
    longDescription: string;
    highlights: string[];
    tips: string[];
    warnings: string[];
    location: string | null;
    bestTime: string | null;
    tags: string[];
    spiceLevel: string | null;
    regionLabel: string | null;
    dateLabel: string | null;
    monthLabel: string | null;
    lat: number | null;
    lng: number | null;
    district: string | null;
    price: string | null;
    rating: number | null;
    duration: string | null;
    transportModes: string[];
    transportTips: string[];
    gettingThere: string | null;
    recommendations: Prisma.JsonValue | null;
    nearbyPlaces: Prisma.JsonValue | null;
    safety: string | null;
    highlighted: boolean;
    status: PublishStatus;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: item.id,
      slug: item.slug,
      category: item.category.toLowerCase(),
      title: item.title,
      subtitle: item.subtitle,
      image: item.image,
      shortDescription: item.shortDescription,
      longDescription: item.longDescription,
      highlights: item.highlights,
      tips: item.tips,
      warnings: item.warnings,
      location: item.location,
      bestTime: item.bestTime,
      tags: item.tags,
      spiceLevel: item.spiceLevel,
      region: item.regionLabel,
      date: item.dateLabel,
      month: item.monthLabel,
      coordinates: item.lat !== null && item.lng !== null ? { lat: item.lat, lng: item.lng } : undefined,
      district: item.district,
      price: item.price,
      rating: item.rating,
      duration: item.duration,
      transportModes: item.transportModes,
      transportTips: item.transportTips,
      gettingThere: item.gettingThere,
      recommendations: Array.isArray(item.recommendations) ? item.recommendations : [],
      stayRecommendations: Array.isArray(item.recommendations) ? item.recommendations : [],
      nearbyPlaces: Array.isArray(item.nearbyPlaces) ? item.nearbyPlaces : [],
      importantPlaces: Array.isArray(item.nearbyPlaces) ? item.nearbyPlaces : [],
      safety: item.safety,
      highlighted: item.highlighted,
      status: item.status,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  private normalizeStringList(values: string[]) {
    return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
  }
}
