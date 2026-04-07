import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { scorePoi, type ScoreInput } from "./engine/scoring";
import { CreateItineraryDto, UpdateItineraryItemDto } from "./dto/create-itinerary.dto";
import { GenerateTripDto, RecalculateTripDto } from "./dto/generate-trip.dto";
import {
  generateItinerary,
  recalculateRoute,
  type PoiCandidate,
  type GenerationInput,
  type GenerationResult,
} from "./engine/generator";
import {
  optimizeRoute,
  suggestPlaces,
  lookupKnownCoordinates,
  type OptimizeInput,
  type OptimizeItem,
} from "./engine/optimizer";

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
        items: {
          include: {
            poi: {
              select: {
                id: true,
                title: true,
                lat: true,
                lng: true,
              }
            }
          }
        },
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

    // 2. Try to find matching POI in DB — uses fuzzy title matching
    //    This links the item to the real POI so we get lat/lng, durationMin, etc.
    let resolvedPoiId: string | undefined;

    // Strategy A: Try explicit poiId first (works for both DB IDs and slugs)
    if (dto.poiId) {
      const byId = await this.prisma.pOI.findUnique({
        where: { id: dto.poiId },
        select: { id: true },
      });
      if (byId) resolvedPoiId = byId.id;
    }

    // Strategy B: Exact title match
    if (!resolvedPoiId && dto.snapshotTitle) {
      const exactMatch = await this.prisma.pOI.findFirst({
        where: { title: { equals: dto.snapshotTitle, mode: 'insensitive' } },
        select: { id: true },
      });
      if (exactMatch) resolvedPoiId = exactMatch.id;
    }

    // Strategy C: Fuzzy title match (title starts with or contains the snapshot title)
    if (!resolvedPoiId && dto.snapshotTitle) {
      const fuzzyMatch = await this.prisma.pOI.findFirst({
        where: { title: { startsWith: dto.snapshotTitle, mode: 'insensitive' } },
        select: { id: true },
      });
      if (fuzzyMatch) resolvedPoiId = fuzzyMatch.id;
    }
    if (!resolvedPoiId && dto.snapshotTitle) {
      const containsMatch = await this.prisma.pOI.findFirst({
        where: { title: { contains: dto.snapshotTitle, mode: 'insensitive' } },
        select: { id: true },
      });
      if (containsMatch) resolvedPoiId = containsMatch.id;
    }

    // 3. Add the item — link to real POI if found, otherwise snapshot-only
    return this.prisma.itineraryItem.create({
      data: {
        itineraryId: itinerary.id,
        dayNumber: dto.dayNumber,
        timeBlock: dto.timeBlock,
        poiId: resolvedPoiId,
        notes: dto.notes,
        snapshotTitle: dto.snapshotTitle,
        snapshotImageUrl: dto.snapshotImageUrl,
        snapshotLocation: dto.snapshotLocation,
        snapshotCategory: dto.snapshotCategory,
        snapshotLat: dto.snapshotLat,
        snapshotLng: dto.snapshotLng,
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

  // ────────── Update Itinerary Status ──────────

  async updateStatus(userId: string, itineraryId: string, status: string) {
    const validStatuses = ['PLANNING', 'ACTIVE', 'COMPLETED'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const itinerary = await this.prisma.itinerary.findUnique({ where: { id: itineraryId } });
    if (!itinerary) throw new NotFoundException(`Itinerary '${itineraryId}' not found.`);
    if (itinerary.userId !== userId) throw new ForbiddenException('Not your itinerary.');

    return this.prisma.itinerary.update({
      where: { id: itineraryId },
      data: { status },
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

  // ────────── AI Trip Generation ──────────

  /**
   * Fetch all published POIs as PoiCandidate[] for the generator.
   */
  private async fetchPoiCandidates(regionSlug?: string): Promise<PoiCandidate[]> {
    const where: any = { status: 'PUBLISHED' };
    if (regionSlug) {
      where.region = { slug: regionSlug };
    }

    const pois = await this.prisma.pOI.findMany({
      where,
      include: {
        category: { select: { slug: true } },
        tags: { include: { tag: { select: { slug: true } } } },
      },
    });

    return pois
      .filter(p => p.lat != null && p.lng != null && p.durationMin != null)
      .map(p => ({
        id: p.id,
        title: p.title,
        lat: p.lat!,
        lng: p.lng!,
        durationMin: p.durationMin!,
        priceLevel: p.priceLevel as 'FREE' | 'LOW' | 'MEDIUM' | 'HIGH',
        categorySlug: p.category.slug,
        tags: p.tags.map(t => t.tag.slug),
        bestTime: p.bestTime ?? undefined,
        description: p.description,
        shortDesc: p.shortDesc ?? undefined,
        images: p.images,
      }));
  }

  /**
   * Generate an AI-optimized trip and save it as an itinerary.
   */
  async generateTrip(userId: string, dto: GenerateTripDto) {
    const candidates = await this.fetchPoiCandidates(dto.regionSlug || 'galle');

    if (candidates.length === 0) {
      throw new BadRequestException('No POIs available for trip generation. Please check the region or try again later.');
    }

    const genInput: GenerationInput = {
      daysCount: dto.daysCount,
      travelStyle: dto.travelStyle,
      preferences: dto.preferences,
      budget: dto.budget,
      travelPace: dto.travelPace,
      startLat: dto.startLat,
      startLng: dto.startLng,
      endLat: dto.endLat,
      endLng: dto.endLng,
    };

    const result: GenerationResult = generateItinerary(candidates, genInput);

    // Persist as a saved itinerary with items
    const itinerary = await this.prisma.itinerary.create({
      data: {
        userId,
        title: dto.title,
        daysCount: dto.daysCount,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        travelers: dto.travelers || 2,
        travelPace: dto.travelPace,
        budget: dto.budget,
        preferencesSnapshot: {
          travelStyle: dto.travelStyle,
          preferences: dto.preferences,
          startLat: dto.startLat,
          startLng: dto.startLng,
          endLat: dto.endLat,
          endLng: dto.endLng,
        },
        regionId: dto.regionSlug
          ? (await this.prisma.region.findUnique({ where: { slug: dto.regionSlug } }))?.id
          : (await this.prisma.region.findUnique({ where: { slug: 'galle' } }))?.id,
        items: {
          create: result.items.map(item => ({
            dayNumber: item.dayNumber,
            timeBlock: item.timeBlock,
            sortOrder: item.sortOrder,
            poiId: item.poiId,
            notes: item.reason,
            snapshotTitle: item.title,
            snapshotCategory: item.categorySlug,
          })),
        },
      },
      include: {
        items: {
          include: {
            poi: {
              select: { id: true, title: true, lat: true, lng: true, images: true, shortDesc: true },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return {
      itinerary,
      generationResult: {
        totalDistanceKm: result.totalDistanceKm,
        summary: result.summary,
        dayBreakdown: result.dayBreakdown,
      },
    };
  }

  /**
   * Recalculate a trip keeping locked items, filling gaps with new recommendations.
   */
  async recalculateTrip(userId: string, itineraryId: string, dto: RecalculateTripDto) {
    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId },
    });

    if (!itinerary) throw new NotFoundException(`Itinerary '${itineraryId}' not found.`);
    if (itinerary.userId !== userId) throw new ForbiddenException('Not your itinerary.');

    let regionSlug = 'galle';
    if (itinerary.regionId) {
      const region = await this.prisma.region.findUnique({
        where: { id: itinerary.regionId },
        select: { slug: true },
      });
      if (region?.slug) {
        regionSlug = region.slug;
      }
    }

    const candidates = await this.fetchPoiCandidates(regionSlug);

    if (candidates.length === 0) {
      throw new BadRequestException('No POIs available for recalculation.');
    }

    const result = recalculateRoute({
      lockedItems: dto.lockedItems,
      input: {
        daysCount: dto.daysCount,
        travelStyle: dto.travelStyle,
        preferences: dto.preferences,
        budget: dto.budget,
        travelPace: dto.travelPace,
        startLat: dto.startLat,
        startLng: dto.startLng,
      },
      allCandidates: candidates,
    });

    // Replace all items with new generation
    await this.prisma.itineraryItem.deleteMany({ where: { itineraryId } });

    await this.prisma.itinerary.update({
      where: { id: itineraryId },
      data: {
        daysCount: dto.daysCount,
        travelPace: dto.travelPace,
        budget: dto.budget,
        preferencesSnapshot: {
          travelStyle: dto.travelStyle,
          preferences: dto.preferences,
          startLat: dto.startLat,
          startLng: dto.startLng,
        },
        items: {
          create: result.items.map(item => ({
            dayNumber: item.dayNumber,
            timeBlock: item.timeBlock,
            sortOrder: item.sortOrder,
            poiId: item.poiId,
            notes: item.reason,
            snapshotTitle: item.title,
            snapshotCategory: item.categorySlug,
          })),
        },
      },
    });

    const updated = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId },
      include: {
        items: {
          include: {
            poi: {
              select: { id: true, title: true, lat: true, lng: true, images: true, shortDesc: true },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return {
      itinerary: updated,
      generationResult: {
        totalDistanceKm: result.totalDistanceKm,
        summary: result.summary,
        dayBreakdown: result.dayBreakdown,
      },
    };
  }

  // ────────── Route Optimization (for Organize Step) ──────────

  /**
   * Optimize the route for an existing itinerary using 2-opt + OSRM road distances.
   * Returns optimized day assignments with reasoning.
   */
  async optimizeItineraryRoute(
    userId: string,
    itineraryId: string,
    lockedItemIds: string[],
    anchorOverrides?: {
      startLat?: number;
      startLng?: number;
      endLat?: number;
      endLng?: number;
      transferDayMaxSightseeing?: 1 | 2;
    },
  ) {
    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId },
      include: {
        items: {
          include: {
            poi: {
              include: {
                category: { select: { slug: true } },
                tags: { include: { tag: { select: { slug: true } } } },
              },
            },
          },
        },
      },
    });

    if (!itinerary) throw new NotFoundException(`Itinerary '${itineraryId}' not found.`);
    if (itinerary.userId !== userId) throw new ForbiddenException('Not your itinerary.');

    if (itinerary.items.length === 0) {
      throw new BadRequestException('No items in itinerary to optimize.');
    }

    // Build OptimizeItem[] from itinerary items
    const optimizeItems: OptimizeItem[] = itinerary.items
      .filter(item => (
        item.poi
        && Number.isFinite(item.poi.lat)
        && Number.isFinite(item.poi.lng)
        && Number.isFinite(item.poi.durationMin)
      )) // only items with complete real POI data
      .map(item => ({
        itemId: item.id,
        poiId: item.poi!.id,
        title: item.poi!.title,
        lat: item.poi!.lat!,
        lng: item.poi!.lng!,
        durationMin: item.poi!.durationMin!,
        priceLevel: item.poi!.priceLevel,
        categorySlug: item.poi!.category.slug,
        tags: item.poi!.tags.map(t => t.tag.slug),
        bestTime: item.poi!.bestTime ?? undefined,
        images: item.poi!.images,
        shortDesc: item.poi!.shortDesc ?? undefined,
        description: item.poi!.description,
        currentDay: item.dayNumber,
        currentSortOrder: item.sortOrder,
      }));

    // Also handle items without POI (snapshot-only) — try to find matching POI by title for real coordinates
    const snapshotOnlyItems = itinerary.items.filter(item => !item.poi && item.snapshotTitle);
    const snapshotItems: OptimizeItem[] = [];

    for (const item of snapshotOnlyItems) {
      // Try to find matching POI in DB by title for real coordinates
      // Use item's own snapshot coordinates if available, then try known coords lookup, then fallback to Galle
      let lat = item.snapshotLat ?? 0;
      let lng = item.snapshotLng ?? 0;
      let durationMin = 90;
      let priceLevel = 'MEDIUM';
      let categorySlug = item.snapshotCategory || 'general';
      let tags: string[] = [];
      let bestTime: string | undefined;
      let matchedPoiId: string | undefined;

      // If no snapshot coordinates, try looking up from well-known POI table
      if (!lat && !lng && item.snapshotTitle) {
        const known = lookupKnownCoordinates(item.snapshotTitle);
        if (known) {
          lat = known.lat;
          lng = known.lng;
        }
      }
      // Final fallback: Galle Fort
      if (!lat && !lng) {
        lat = 6.0267;
        lng = 80.2170;
      }

      if (item.snapshotTitle) {
        // Try exact match first, then fuzzy (startsWith, contains)
        let matchedPoi = await this.prisma.pOI.findFirst({
          where: { title: { equals: item.snapshotTitle, mode: 'insensitive' } },
          include: {
            category: { select: { slug: true } },
            tags: { include: { tag: { select: { slug: true } } } },
          },
        });
        if (!matchedPoi) {
          matchedPoi = await this.prisma.pOI.findFirst({
            where: { title: { startsWith: item.snapshotTitle, mode: 'insensitive' } },
            include: {
              category: { select: { slug: true } },
              tags: { include: { tag: { select: { slug: true } } } },
            },
          });
        }
        if (!matchedPoi) {
          matchedPoi = await this.prisma.pOI.findFirst({
            where: { title: { contains: item.snapshotTitle, mode: 'insensitive' } },
            include: {
              category: { select: { slug: true } },
              tags: { include: { tag: { select: { slug: true } } } },
            },
          });
        }
        if (matchedPoi && matchedPoi.lat != null && matchedPoi.lng != null) {
          lat = matchedPoi.lat;
          lng = matchedPoi.lng;
          durationMin = matchedPoi.durationMin ?? 90;
          priceLevel = matchedPoi.priceLevel;
          categorySlug = matchedPoi.category.slug;
          tags = matchedPoi.tags.map(t => t.tag.slug);
          bestTime = matchedPoi.bestTime ?? undefined;
          matchedPoiId = matchedPoi.id;

          // Also update the item to link to the real POI for future use
          await this.prisma.itineraryItem.update({
            where: { id: item.id },
            data: { poiId: matchedPoi.id },
          });
        }
      }

      snapshotItems.push({
        itemId: item.id,
        poiId: matchedPoiId || item.id,
        title: item.snapshotTitle || 'Unknown',
        lat,
        lng,
        durationMin,
        priceLevel,
        categorySlug,
        tags,
        bestTime,
        currentDay: item.dayNumber,
        currentSortOrder: item.sortOrder,
      });
    }

    const allItems = [...optimizeItems, ...snapshotItems];

    if (allItems.length === 0) {
      throw new BadRequestException('No valid items found for optimization.');
    }

    // Build preferences from itinerary metadata
    const prefs = itinerary.preferencesSnapshot as any || {};
    const defaultAirport = { lat: 7.1808, lng: 79.8841 };
    const startLat = anchorOverrides?.startLat ?? prefs.startLat ?? defaultAirport.lat;
    const startLng = anchorOverrides?.startLng ?? prefs.startLng ?? defaultAirport.lng;
    const endLat = anchorOverrides?.endLat ?? prefs.endLat ?? defaultAirport.lat;
    const endLng = anchorOverrides?.endLng ?? prefs.endLng ?? defaultAirport.lng;
    const transferDayMaxSightseeing = anchorOverrides?.transferDayMaxSightseeing === 1
      ? 1
      : (prefs.transferDayMaxSightseeing === 1 ? 1 : 2);

    if (
      !Number.isFinite(startLat)
      || !Number.isFinite(startLng)
      || !Number.isFinite(endLat)
      || !Number.isFinite(endLng)
    ) {
      throw new BadRequestException('Invalid start/end coordinates.');
    }

    const mergedPreferencesSnapshot = {
      ...prefs,
      startLat,
      startLng,
      endLat,
      endLng,
      transferDayMaxSightseeing,
    };

    const preferences: GenerationInput = {
      daysCount: itinerary.daysCount,
      travelStyle: prefs.travelStyle || 'SOLO',
      preferences: prefs.preferences || [],
      budget: (itinerary.budget as any) || 'MEDIUM',
      travelPace: (itinerary.travelPace as any) || 'MODERATE',
      startLat,
      startLng,
      endLat,
      endLng,
    };

    await this.prisma.itinerary.update({
      where: { id: itineraryId },
      data: {
        preferencesSnapshot: mergedPreferencesSnapshot as any,
      },
    });

    const optimizeInput: OptimizeInput = {
      items: allItems,
      preferences,
      lockedItemIds,
      transferDayMaxSightseeing,
    };

    const result = await optimizeRoute(optimizeInput);

    let overflowRecommendation: {
      additionalDaysNeeded: number;
      recommendedTotalDays: number;
    } | null = null;

    if (result.overflow.length > 0) {
      const currentDays = preferences.daysCount;
      const maxDaysToTry = Math.min(14, currentDays + 7);

      for (let suggestedDays = currentDays + 1; suggestedDays <= maxDaysToTry; suggestedDays++) {
        const simulated = await optimizeRoute({
          ...optimizeInput,
          preferences: {
            ...preferences,
            daysCount: suggestedDays,
          },
        });

        if (simulated.overflow.length === 0) {
          overflowRecommendation = {
            additionalDaysNeeded: suggestedDays - currentDays,
            recommendedTotalDays: suggestedDays,
          };
          break;
        }
      }
    }

    // Apply assignments back to DB
    for (const assignment of result.assignments) {
      await this.prisma.itineraryItem.update({
        where: { id: assignment.itemId },
        data: {
          dayNumber: assignment.dayNumber,
          timeBlock: assignment.timeBlock,
          sortOrder: assignment.sortOrder,
          notes: assignment.reason,
        },
      });
    }

    const assignmentIds = new Set(result.assignments.map(a => a.itemId));
    const overflowReasonByItemId = new Map(result.overflow.map(o => [o.itemId, o.reason]));

    for (const item of itinerary.items) {
      if (assignmentIds.has(item.id)) continue;

      await this.prisma.itineraryItem.update({
        where: { id: item.id },
        data: {
          dayNumber: 0,
          timeBlock: 'MORNING',
          sortOrder: 0,
          notes: overflowReasonByItemId.get(item.id) || 'Not feasible with current constraints',
        },
      });
    }

    // Fetch updated itinerary
    const updated = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId },
      include: {
        items: {
          include: {
            poi: {
              select: { id: true, title: true, lat: true, lng: true, images: true, shortDesc: true, durationMin: true, priceLevel: true, bestTime: true },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return {
      itinerary: updated,
      optimization: {
        totalDistanceKm: result.totalDistanceKm,
        totalTravelMin: result.totalTravelMin,
        reasoning: result.reasoning,
        dayBreakdown: result.dayBreakdown,
        assignments: result.assignments,
        overflow: result.overflow,
        stayRecommendations: result.stayRecommendations,
        overflowRecommendation,
      },
    };
  }

  // ────────── AI Suggestions (for Add Places Step) ──────────

  /**
   * Suggest places to add to an itinerary based on what's already in the trip.
   */
  async suggestPlacesForItinerary(
    userId: string,
    itineraryId: string,
    limit = 5,
  ) {
    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId },
      include: {
        region: {
          select: { slug: true },
        },
        items: {
          include: {
            poi: { select: { id: true } },
          },
        },
      },
    });

    if (!itinerary) throw new NotFoundException(`Itinerary '${itineraryId}' not found.`);
    if (itinerary.userId !== userId) throw new ForbiddenException('Not your itinerary.');

    // Get all available candidates
    const candidates = await this.fetchPoiCandidates(itinerary.region?.slug ?? 'galle');

    // Existing POI IDs in the trip
    const existingPoiIds = itinerary.items
      .map(item => item.poi?.id ?? item.poiId)
      .filter(Boolean) as string[];

    // Build preferences from itinerary metadata
    const prefs = itinerary.preferencesSnapshot as any || {};
    const preferences: GenerationInput = {
      daysCount: itinerary.daysCount,
      travelStyle: prefs.travelStyle || 'SOLO',
      preferences: prefs.preferences || [],
      budget: (itinerary.budget as any) || 'MEDIUM',
      travelPace: (itinerary.travelPace as any) || 'MODERATE',
    };

    const suggestions = suggestPlaces({
      existingPoiIds,
      allCandidates: candidates,
      preferences,
      limit,
    });

    return suggestions.map(s => ({
      id: s.poi.id,
      title: s.poi.title,
      categorySlug: s.poi.categorySlug,
      tags: s.poi.tags,
      lat: s.poi.lat,
      lng: s.poi.lng,
      durationMin: s.poi.durationMin,
      priceLevel: s.poi.priceLevel,
      bestTime: s.poi.bestTime,
      images: s.poi.images,
      shortDesc: s.poi.shortDesc,
      description: s.poi.description,
      score: s.score,
      reason: s.reason,
      complementsExisting: s.complementsExisting,
    }));
  }

  // ────────── Get single itinerary by ID ──────────

  async findItineraryById(userId: string, itineraryId: string) {
    const itinerary = await this.prisma.itinerary.findUnique({
      where: { id: itineraryId },
      include: {
        items: {
          include: {
            poi: {
              select: {
                id: true,
                title: true,
                lat: true,
                lng: true,
                images: true,
                shortDesc: true,
                description: true,
                durationMin: true,
                priceLevel: true,
                bestTime: true,
                category: { select: { slug: true, name: true } },
                tags: { include: { tag: { select: { slug: true, name: true } } } },
              },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!itinerary) throw new NotFoundException(`Itinerary '${itineraryId}' not found.`);
    if (itinerary.userId !== userId) throw new ForbiddenException('Not your itinerary.');

    return itinerary;
  }
}
