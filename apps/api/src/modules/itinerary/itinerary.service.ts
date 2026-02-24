import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { scorePoi, type ScoreInput } from "./engine/scoring";
import { CreateItineraryDto } from "./dto/create-itinerary.dto";

@Injectable()
export class ItineraryService {
  constructor(private prisma: PrismaService) { }

  calculateScore(input: ScoreInput) {
    return scorePoi(input);
  }

  async create(userId: string, dto: CreateItineraryDto) {
    let regionId: string | undefined = undefined;

    // Only look up region if regionSlug is provided
    if (dto.regionSlug) {
      const region = await this.prisma.region.findUnique({
        where: { slug: dto.regionSlug },
      });

      if (!region) {
        throw new NotFoundException(`Region '${dto.regionSlug}' not found.`);
      }
      regionId = region.id;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { regionSlug: _regionSlug, startDate, ...itemsData } = dto;

    return this.prisma.itinerary.create({
      data: {
        userId,
        regionId,
        title: dto.title,
        daysCount: dto.daysCount,
        startDate: startDate ? new Date(startDate) : null,
        preferencesSnapshot: dto.preferencesSnapshot ? (dto.preferencesSnapshot as any) : null,
        items: {
          create: dto.items?.map(item => ({
            dayNumber: item.dayNumber,
            timeBlock: item.timeBlock,
            // poiId intentionally omitted - FK would fail for mock frontend POIs
            notes: item.notes,
            snapshotTitle: item.snapshotTitle,
            snapshotImageUrl: item.snapshotImageUrl,
            snapshotLocation: item.snapshotLocation,
            snapshotCategory: item.snapshotCategory,
          })) || []
        }
      },
      include: {
        items: true,
      }
    });
  }

  async findAllUserItineraries(userId: string) {
    return this.prisma.itinerary.findMany({
      where: { userId },
      include: {
        region: { select: { name: true, slug: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addItem(userId: string, itineraryId: string, dto: import('./dto/create-itinerary.dto').CreateItineraryItemDto) {
    // 1. Verify the itinerary exists and belongs to the user
    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId }
    });

    if (!itinerary) {
      throw new NotFoundException(`Itinerary '${itineraryId}' not found.`);
    }

    if (itinerary.userId !== userId) {
      throw new ForbiddenException(`You do not have permission to modify this itinerary.`);
    }

    // 2. Add the item with snapshot data
    // NOTE: poiId is NOT stored - frontend POIs are mock data, not in DB.
    // We only store snapshot fields for frontend POIs.
    return this.prisma.itineraryItem.create({
      data: {
        itineraryId: itinerary.id,
        dayNumber: dto.dayNumber,
        timeBlock: dto.timeBlock,
        // poiId intentionally omitted - FK would fail for mock frontend POIs
        notes: dto.notes,
        snapshotTitle: dto.snapshotTitle,
        snapshotImageUrl: dto.snapshotImageUrl,
        snapshotLocation: dto.snapshotLocation,
        snapshotCategory: dto.snapshotCategory,
      }
    });
  }

  async deleteItinerary(userId: string, itineraryId: string) {
    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId }
    });

    if (!itinerary) {
      throw new NotFoundException(`Itinerary '${itineraryId}' not found.`);
    }

    if (itinerary.userId !== userId) {
      throw new ForbiddenException(`You do not have permission to delete this itinerary.`);
    }

    // Delete items first (cascade), then itinerary
    await this.prisma.itineraryItem.deleteMany({
      where: { itineraryId }
    });

    return this.prisma.itinerary.delete({
      where: { id: itineraryId }
    });
  }

  async updateItinerary(userId: string, itineraryId: string, dto: import('./dto/create-itinerary.dto').UpdateItineraryDto) {
    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId }
    });

    if (!itinerary) {
      throw new NotFoundException(`Itinerary '${itineraryId}' not found.`);
    }

    if (itinerary.userId !== userId) {
      throw new ForbiddenException(`You do not have permission to modify this itinerary.`);
    }

    return this.prisma.itinerary.update({
      where: { id: itineraryId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.daysCount && { daysCount: dto.daysCount }),
        ...(dto.startDate && { startDate: new Date(dto.startDate) }),
        ...(dto.preferencesSnapshot && { preferencesSnapshot: dto.preferencesSnapshot as any }),
      },
      include: {
        items: true,
      }
    });
  }

  async checkDuplicateTitle(userId: string, title: string, excludeId?: string) {
    const existing = await this.prisma.itinerary.findFirst({
      where: {
        userId,
        title: { equals: title, mode: 'insensitive' },
        ...(excludeId && { id: { not: excludeId } })
      }
    });
    return !!existing;
  }

  async deleteItem(userId: string, itineraryId: string, itemId: string) {
    // 1. Verify the itinerary exists and belongs to the user
    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId }
    });
    if (!itinerary) {
      throw new Error('Itinerary not found');
    }
    if (itinerary.userId !== userId) {
      throw new Error('Unauthorized');
    }

    // 2. Delete the item
    return this.prisma.itineraryItem.delete({
      where: { id: itemId }
    });
  }

  async deleteAllUserItineraries(userId: string) {
    // First delete all items from user's itineraries
    const userItineraries = await this.prisma.itinerary.findMany({
      where: { userId },
      select: { id: true }
    });

    const itineraryIds = userItineraries.map(i => i.id);

    if (itineraryIds.length > 0) {
      await this.prisma.itineraryItem.deleteMany({
        where: { itineraryId: { in: itineraryIds } }
      });
    }

    // Then delete all itineraries
    return this.prisma.itinerary.deleteMany({
      where: { userId }
    });
  }
}
