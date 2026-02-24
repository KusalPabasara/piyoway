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
    const region = await this.prisma.region.findUnique({
      where: { slug: dto.regionSlug },
    });

    if (!region) {
      throw new NotFoundException(`Region '${dto.regionSlug}' not found.`);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { regionSlug: _regionSlug, startDate, ...itemsData } = dto;

    return this.prisma.itinerary.create({
      data: {
        userId,
        regionId: region.id,
        title: dto.title,
        daysCount: dto.daysCount,
        startDate: startDate ? new Date(startDate) : null,
        preferencesSnapshot: dto.preferencesSnapshot ? (dto.preferencesSnapshot as any) : null,
        items: {
          create: dto.items?.map(item => ({
            dayNumber: item.dayNumber,
            timeBlock: item.timeBlock,
            poiId: item.poiId,
            notes: item.notes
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

    // 2. Add the item
    return this.prisma.itineraryItem.create({
      data: {
        itineraryId: itinerary.id,
        dayNumber: dto.dayNumber,
        timeBlock: dto.timeBlock,
        poiId: dto.poiId,
        notes: dto.notes
      }
    });
  }
}
