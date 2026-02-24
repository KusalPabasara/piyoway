import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { scorePoi, type ScoreInput } from "./engine/scoring";
import { CreateItineraryDto, UpdateItineraryItemDto } from "./dto/create-itinerary.dto";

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
        guide: {
          select: {
            id: true,
            name: true,
            image: true,
            languages: true,
            specialization: true,
            experience: true,
            rating: true,
            pricingRange: true,
          }
        },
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

    // Build update data with all supported fields
    const updateData: any = {};
    
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.daysCount !== undefined) updateData.daysCount = dto.daysCount;
    if (dto.startDate !== undefined) updateData.startDate = new Date(dto.startDate);
    if (dto.travelers !== undefined) updateData.travelers = dto.travelers;
    if (dto.travelPace !== undefined) updateData.travelPace = dto.travelPace;
    if (dto.startTime !== undefined) updateData.startTime = dto.startTime;
    if (dto.budget !== undefined) updateData.budget = dto.budget;
    if (dto.guideId !== undefined) updateData.guideId = dto.guideId; // can be null to remove guide
    if (dto.preferencesSnapshot !== undefined) updateData.preferencesSnapshot = dto.preferencesSnapshot as any;

    return this.prisma.itinerary.update({
      where: { id: itineraryId },
      data: updateData,
      include: {
        items: true,
        guide: true, // Include guide info in response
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

  async updateItem(userId: string, itineraryId: string, itemId: string, dto: UpdateItineraryItemDto) {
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

    // 2. Verify the item exists and belongs to the itinerary
    const item = await this.prisma.itineraryItem.findUnique({
      where: { id: itemId }
    });

    if (!item || item.itineraryId !== itineraryId) {
      throw new NotFoundException(`Item '${itemId}' not found in itinerary.`);
    }

    // 3. Build update data
    const updateData: any = {};
    if (dto.dayNumber !== undefined) updateData.dayNumber = dto.dayNumber;
    if (dto.timeBlock !== undefined) updateData.timeBlock = dto.timeBlock;
    if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder;
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    // 4. Update the item
    return this.prisma.itineraryItem.update({
      where: { id: itemId },
      data: updateData
    });
  }
}
