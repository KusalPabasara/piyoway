import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  DiscoverContentCategory,
  DiscoverRecommendationKind,
  DiscoverRecommendationType,
  DiscoverTransportMode,
  Prisma,
  PublishStatus,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDiscoverItemDto, UpdateDiscoverItemDto } from './dto/discover-item.dto';
import { CloudinaryAssetsService } from '../../common/services/cloudinary-assets.service';

interface DiscoverRecommendationResponse {
  id: string;
  kind: DiscoverRecommendationKind;
  type: DiscoverRecommendationType;
  name: string;
  priceLevel?: string;
  distance?: string;
  notes?: string;
  lat?: number;
  lng?: number;
  location?: string;
  district?: string;
}

interface DiscoverNearbyPlaceResponse {
  id: string;
  name: string;
  type: string;
  distance?: string;
  description?: string;
  lat?: number;
  lng?: number;
}

export interface DiscoverItemResponse {
  id: string;
  category: string;
  title: string;
  subtitle?: string;
  image: string;
  shortDescription: string;
  longDescription?: string;
  highlights?: string[];
  tips?: string[];
  warnings?: string[];
  location?: string;
  bestTime?: string;
  tags: string[];
  spiceLevel?: string;
  region?: string;
  date?: string;
  month?: string;
  startDate?: string;
  endDate?: string;
  coordinates?: { lat: number; lng: number };
  district?: string;
  price?: string;
  rating?: number;
  duration?: string;
  highlighted?: boolean;
  transportModes?: string[];
  transportTips?: string[];
  transportOptions?: {
    pickMe: boolean;
    uber: boolean;
    localBus: boolean;
    train: boolean;
    tips: string[];
  };
  gettingThere?: string;
  recommendations?: DiscoverRecommendationResponse[];
  stayRecommendations?: DiscoverRecommendationResponse[];
  nearbyPlaces?: DiscoverNearbyPlaceResponse[];
  importantPlaces?: DiscoverNearbyPlaceResponse[];
  safety?: string;
  regionId?: string;
  discoverCategory?: string;
  primaryImage?: string;
  images?: string[];
  status?: string;
  priceLevel?: string;
  eventMonth?: string;
  eventDate?: string;
}

const CATEGORY_RECOMMENDATION_RULES: Record<DiscoverContentCategory, DiscoverRecommendationKind[]> = {
  CULTURE: [DiscoverRecommendationKind.RELATED_PLACE],
  CUISINE: [DiscoverRecommendationKind.WHERE_TO_TRY],
  EXPERIENCE: [DiscoverRecommendationKind.WHERE_TO_STAY, DiscoverRecommendationKind.RELATED_PLACE],
  EVENT: [DiscoverRecommendationKind.RELATED_PLACE],
};

@Injectable()
export class DiscoverService {
  constructor(
    private prisma: PrismaService,
    private readonly cloudinaryAssets: CloudinaryAssetsService,
  ) {}

  async findAll(category?: string): Promise<DiscoverItemResponse[]> {
    const where: Prisma.DiscoverContentWhereInput = { status: PublishStatus.PUBLISHED };

    const normalizedCategory = this.normalizeCategory(category);
    if (normalizedCategory) {
      where.category = normalizedCategory;
    }

    const items = await this.prisma.discoverContent.findMany({
      where,
      include: this.baseInclude(),
      orderBy: [{ highlighted: 'desc' }, { createdAt: 'desc' }],
    });

    return items.map((item) => this.mapToDiscoverItem(item));
  }

  async findAllAdmin(category?: string): Promise<DiscoverItemResponse[]> {
    const where: Prisma.DiscoverContentWhereInput = {};

    const normalizedCategory = this.normalizeCategory(category);
    if (normalizedCategory) {
      where.category = normalizedCategory;
    }

    const items = await this.prisma.discoverContent.findMany({
      where,
      include: this.baseInclude(),
      orderBy: [{ status: 'asc' }, { highlighted: 'desc' }, { createdAt: 'desc' }],
    });

    return items.map((item) => this.mapToDiscoverItem(item));
  }

  async findOne(id: string): Promise<DiscoverItemResponse> {
    const item = await this.prisma.discoverContent.findFirst({
      where: { id, status: PublishStatus.PUBLISHED },
      include: this.baseInclude(),
    });

    if (!item) {
      throw new NotFoundException(`Discover item with ID ${id} not found`);
    }

    return this.mapToDiscoverItem(item);
  }

  async findOneAdmin(id: string): Promise<DiscoverItemResponse> {
    const item = await this.prisma.discoverContent.findUnique({
      where: { id },
      include: this.baseInclude(),
    });

    if (!item) {
      throw new NotFoundException(`Discover item with ID ${id} not found`);
    }

    return this.mapToDiscoverItem(item);
  }

  async create(dto: CreateDiscoverItemDto): Promise<DiscoverItemResponse> {
    this.validateCategoryPayload(dto.discoverCategory, dto.recommendations);

    const item = await this.prisma.$transaction(async (tx) => {
      const tagIds = await this.ensureTags(tx, dto.tagNames || []);
      const created = await tx.discoverContent.create({
        data: {
          title: dto.title,
          subtitle: dto.subtitle,
          shortDescription: dto.shortDescription,
          longDescription: dto.longDescription,
          description: dto.description,
          primaryImage: dto.primaryImage,
          images: dto.images || [],
          lat: dto.lat,
          lng: dto.lng,
          location: dto.location,
          district: dto.district,
          bestTime: dto.bestTime,
          duration: dto.duration,
          price: dto.price,
          priceLevel: dto.priceLevel,
          category: dto.discoverCategory,
          highlights: dto.highlights || [],
          tips: dto.tips || [],
          rating: dto.rating,
          highlighted: dto.highlighted || false,
          status: dto.status || PublishStatus.PUBLISHED,
          spiceLevel: dto.spiceLevel,
          eventMonth: dto.eventMonth,
          eventDate: dto.eventDate,
          startDate: dto.startDate ? new Date(dto.startDate) : undefined,
          endDate: dto.endDate ? new Date(dto.endDate) : undefined,
          regionId: dto.regionId,
          transportModes: dto.transportModes || [],
          transportTips: dto.transportTips || [],
          gettingThere: dto.gettingThere,
          safety: dto.safety,
          warnings: dto.warnings || [],
        },
      });

      await this.replaceTags(tx, created.id, tagIds);
      await this.replaceRecommendations(tx, created.id, dto.recommendations || []);
      await this.replaceNearbyPlaces(tx, created.id, dto.nearbyPlaces || []);

      return created;
    });

    return this.findOneAdmin(item.id);
  }

  async update(id: string, dto: UpdateDiscoverItemDto): Promise<DiscoverItemResponse> {
    const existing = await this.prisma.discoverContent.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Discover item with ID ${id} not found`);
    }

    const category = dto.discoverCategory || existing.category;
    this.validateCategoryPayload(category, dto.recommendations);

    await this.prisma.$transaction(async (tx) => {
      if (dto.tagNames) {
        const tagIds = await this.ensureTags(tx, dto.tagNames);
        await this.replaceTags(tx, id, tagIds);
      }

      await tx.discoverContent.update({
        where: { id },
        data: {
          title: dto.title,
          subtitle: dto.subtitle,
          shortDescription: dto.shortDescription,
          longDescription: dto.longDescription,
          description: dto.description,
          primaryImage: dto.primaryImage,
          images: dto.images,
          lat: dto.lat,
          lng: dto.lng,
          location: dto.location,
          district: dto.district,
          bestTime: dto.bestTime,
          duration: dto.duration,
          price: dto.price,
          priceLevel: dto.priceLevel,
          category: dto.discoverCategory,
          highlights: dto.highlights,
          tips: dto.tips,
          rating: dto.rating,
          highlighted: dto.highlighted,
          status: dto.status,
          spiceLevel: dto.spiceLevel,
          eventMonth: dto.eventMonth,
          eventDate: dto.eventDate,
          startDate: dto.startDate ? new Date(dto.startDate) : undefined,
          endDate: dto.endDate ? new Date(dto.endDate) : undefined,
          regionId: dto.regionId,
          transportModes: dto.transportModes,
          transportTips: dto.transportTips,
          gettingThere: dto.gettingThere,
          safety: dto.safety,
          warnings: dto.warnings,
        },
      });

      if (dto.recommendations) {
        await this.replaceRecommendations(tx, id, dto.recommendations);
      }
      if (dto.nearbyPlaces) {
        await this.replaceNearbyPlaces(tx, id, dto.nearbyPlaces);
      }
    });

    const nextPrimaryImage = dto.primaryImage !== undefined ? dto.primaryImage : existing.primaryImage;
    const nextImages = dto.images !== undefined ? dto.images : existing.images;
    await this.cloudinaryAssets.deleteRemovedImages(
      this.collectImageUrls(existing.primaryImage, existing.images),
      this.collectImageUrls(nextPrimaryImage, nextImages),
    );

    return this.findOneAdmin(id);
  }

  async delete(id: string): Promise<{ message: string }> {
    const existing = await this.prisma.discoverContent.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Discover item with ID ${id} not found`);
    }

    await this.prisma.discoverContent.delete({ where: { id } });
    await this.cloudinaryAssets.deleteByUrls(this.collectImageUrls(existing.primaryImage, existing.images));
    return { message: `Discover item ${id} deleted successfully` };
  }

  private baseInclude() {
    return {
      tags: { include: { tag: true } },
      region: true,
      recommendations: { orderBy: { sortOrder: 'asc' as const } },
      nearbyPlaces: { orderBy: { sortOrder: 'asc' as const } },
    };
  }

  private normalizeCategory(category?: string): DiscoverContentCategory | undefined {
    if (!category || category === 'all') {
      return undefined;
    }

    const normalizedCategory = category.toUpperCase() as DiscoverContentCategory;
    if (!(normalizedCategory in DiscoverContentCategory)) {
      throw new BadRequestException(
        'category must be one of the following values: CULTURE, CUISINE, EXPERIENCE, EVENT',
      );
    }

    return normalizedCategory;
  }

  private mapToDiscoverItem(item: any): DiscoverItemResponse {
    const recommendations = (item.recommendations || []).map((rec: any) => ({
      id: rec.id,
      kind: rec.kind,
      type: rec.type,
      name: rec.name,
      priceLevel: rec.priceLevel || undefined,
      distance: rec.distance || undefined,
      notes: rec.notes || undefined,
      lat: rec.lat ?? undefined,
      lng: rec.lng ?? undefined,
      location: rec.location || undefined,
      district: rec.district || undefined,
    }));

    const nearbyPlaces = (item.nearbyPlaces || []).map((place: any) => ({
      id: place.id,
      name: place.name,
      type: place.type,
      distance: place.distance || undefined,
      description: place.description || undefined,
      lat: place.lat ?? undefined,
      lng: place.lng ?? undefined,
    }));

    const transportModes = item.transportModes || [];
    const transportTips = item.transportTips || [];
    const hasTransportInfo =
      item.category !== DiscoverContentCategory.CUISINE &&
      (transportModes.length > 0 || transportTips.length > 0 || Boolean(item.gettingThere?.trim()));

    return {
      id: item.id,
      category: item.category?.toLowerCase() || 'experience',
      title: item.title,
      subtitle: item.subtitle,
      image: item.primaryImage || (item.images?.length > 0 ? item.images[0] : ''),
      shortDescription: item.shortDescription || item.description?.substring(0, 150) || '',
      longDescription: item.longDescription || item.description,
      highlights: item.highlights || [],
      tips: item.tips || [],
      warnings: item.warnings || [],
      location: item.location,
      bestTime: item.bestTime,
      tags: item.tags?.map((t: any) => t.tag.name) || [],
      spiceLevel: item.spiceLevel?.replace('_', '-') || undefined,
      region: item.region?.name,
      date: item.eventDate,
      month: item.eventMonth,
      startDate: item.startDate?.toISOString() || undefined,
      endDate: item.endDate?.toISOString() || undefined,
      coordinates: item.lat != null && item.lng != null ? { lat: item.lat, lng: item.lng } : undefined,
      district: item.district,
      price: item.price,
      rating: item.rating,
      duration: item.duration,
      highlighted: item.highlighted,
      transportModes: hasTransportInfo ? transportModes : [],
      transportTips: hasTransportInfo ? transportTips : [],
      transportOptions: hasTransportInfo ? {
        pickMe: transportModes.includes(DiscoverTransportMode.PICKME),
        uber: transportModes.includes(DiscoverTransportMode.UBER),
        localBus: transportModes.includes(DiscoverTransportMode.LOCAL_BUS),
        train: transportModes.includes(DiscoverTransportMode.TRAIN),
        tips: transportTips,
      } : undefined,
      gettingThere: hasTransportInfo ? item.gettingThere : undefined,
      recommendations,
      stayRecommendations: recommendations,
      nearbyPlaces,
      importantPlaces: nearbyPlaces,
      safety: item.safety,
      regionId: item.regionId,
      discoverCategory: item.category,
      primaryImage: item.primaryImage,
      images: item.images || [],
      status: item.status,
      priceLevel: item.priceLevel,
      eventMonth: item.eventMonth,
      eventDate: item.eventDate,
    };
  }

  private validateCategoryPayload(
    category: DiscoverContentCategory,
    recommendations?: Array<{ kind: DiscoverRecommendationKind }>,
  ) {
    if (!recommendations?.length) return;

    const allowedKinds = CATEGORY_RECOMMENDATION_RULES[category];
    const invalid = recommendations.find((rec) => !allowedKinds.includes(rec.kind));
    if (invalid) {
      throw new BadRequestException(
        `Recommendation kind ${invalid.kind} is not allowed for category ${category}`,
      );
    }
  }

  private async replaceTags(tx: Prisma.TransactionClient, discoverContentId: string, tagIds: string[]) {
    await tx.discoverContentTag.deleteMany({ where: { discoverContentId } });
    if (!tagIds.length) return;
    await tx.discoverContentTag.createMany({
      data: tagIds.map((tagId) => ({ discoverContentId, tagId })),
    });
  }

  private async replaceRecommendations(
    tx: Prisma.TransactionClient,
    discoverContentId: string,
    recommendations: CreateDiscoverItemDto['recommendations'] | UpdateDiscoverItemDto['recommendations'],
  ) {
    await tx.discoverRecommendation.deleteMany({ where: { discoverContentId } });
    if (!recommendations?.length) return;

    await tx.discoverRecommendation.createMany({
      data: recommendations
        .filter((rec) => rec.name.trim())
        .map((rec, index) => ({
          discoverContentId,
          kind: rec.kind,
          type: rec.type,
          name: rec.name.trim(),
          priceLevel: rec.priceLevel,
          distance: rec.distance || undefined,
          notes: rec.notes || undefined,
          lat: rec.lat,
          lng: rec.lng,
          location: rec.location || undefined,
          district: rec.district || undefined,
          sortOrder: index,
        })),
    });
  }

  private async replaceNearbyPlaces(
    tx: Prisma.TransactionClient,
    discoverContentId: string,
    nearbyPlaces: CreateDiscoverItemDto['nearbyPlaces'] | UpdateDiscoverItemDto['nearbyPlaces'],
  ) {
    await tx.discoverNearbyPlace.deleteMany({ where: { discoverContentId } });
    if (!nearbyPlaces?.length) return;

    await tx.discoverNearbyPlace.createMany({
      data: nearbyPlaces
        .filter((place) => place.name.trim())
        .map((place, index) => ({
          discoverContentId,
          name: place.name.trim(),
          type: place.type.trim(),
          distance: place.distance || undefined,
          description: place.description || undefined,
          lat: place.lat,
          lng: place.lng,
          sortOrder: index,
        })),
    });
  }

  private async ensureTags(
    tx: Prisma.TransactionClient,
    tagNames: string[],
  ): Promise<string[]> {
    const tagIds: string[] = [];

    for (const name of tagNames) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const tag = await tx.tag.upsert({
        where: { slug },
        update: { name },
        create: { slug, name },
      });
      tagIds.push(tag.id);
    }

    return tagIds;
  }

  private collectImageUrls(primaryImage?: string | null, images: string[] = []): string[] {
    return [...new Set([primaryImage, ...images].filter((value): value is string => Boolean(value)))];
  }
}
