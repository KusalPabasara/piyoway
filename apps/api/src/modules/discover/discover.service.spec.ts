import { BadRequestException, NotFoundException } from '@nestjs/common';
import {
  DiscoverContentCategory,
  DiscoverRecommendationKind,
  DiscoverRecommendationType,
  DiscoverTransportMode,
  PublishStatus,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { DiscoverService } from './discover.service';
import { CloudinaryAssetsService } from '../../common/services/cloudinary-assets.service';

describe('DiscoverService', () => {
  const prisma = {
    discoverContent: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    discoverContentTag: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    },
    discoverRecommendation: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    },
    discoverNearbyPlace: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    },
    tag: {
      findUnique: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
    },
    $transaction: jest.fn(),
  } as unknown as PrismaService;

  const cloudinaryAssets = {
    deleteRemovedImages: jest.fn(),
    deleteByUrls: jest.fn(),
  } as unknown as CloudinaryAssetsService;

  const service = new DiscoverService(prisma, cloudinaryAssets);

  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.$transaction as jest.Mock).mockImplementation(async (callback: any) => callback(prisma));
  });

  it('hides transport details for cuisine items while keeping recommendations', async () => {
    (prisma.discoverContent.findUnique as jest.Mock).mockResolvedValue({
      id: 'disc-1',
      category: DiscoverContentCategory.CUISINE,
      title: 'Kottu',
      subtitle: 'Street food',
      description: 'Long description',
      shortDescription: 'Short description',
      longDescription: 'Long description',
      primaryImage: '/img.jpg',
      images: ['/img.jpg'],
      lat: 6.9,
      lng: 79.8,
      location: 'Colombo',
      district: 'Colombo District',
      bestTime: 'Night',
      duration: '30 min',
      price: 'LKR 900',
      rating: 4.5,
      highlighted: true,
      transportModes: [DiscoverTransportMode.PICKME, DiscoverTransportMode.LOCAL_BUS],
      transportTips: ['Busy after 7 PM'],
      gettingThere: 'Take a tuk-tuk',
      safety: 'Use busy stalls',
      warnings: ['Can be spicy'],
      regionId: 'region-1',
      region: { name: 'Colombo & Western' },
      tags: [{ tag: { name: 'Street Food' } }],
      recommendations: [{
        id: 'rec-1',
        kind: DiscoverRecommendationKind.WHERE_TO_TRY,
        type: DiscoverRecommendationType.RESTAURANT,
        name: 'Pilawoos',
        priceLevel: 'LOW',
        distance: 'Bambalapitiya',
        notes: 'Late night',
        lat: 6.91,
        lng: 79.85,
        location: 'Bambalapitiya',
        district: 'Colombo District',
      }],
      nearbyPlaces: [],
      status: PublishStatus.DRAFT,
      priceLevel: 'LOW',
      eventMonth: null,
      eventDate: null,
      spiceLevel: 'HOT',
      startDate: null,
      endDate: null,
    });

    const item = await service.findOneAdmin('disc-1');

    expect(item.status).toBe('DRAFT');
    expect(item.transportModes).toEqual([]);
    expect(item.transportOptions).toBeUndefined();
    expect(item.gettingThere).toBeUndefined();
    expect(item.recommendations).toHaveLength(1);
    expect(item.recommendations?.[0].kind).toBe('WHERE_TO_TRY');
  });

  it('returns draft discover items to admins in list view', async () => {
    (prisma.discoverContent.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'disc-draft',
        category: DiscoverContentCategory.EVENT,
        title: 'Vesak',
        description: 'Festival',
        shortDescription: 'Festival',
        longDescription: 'Festival',
        primaryImage: '/vesak.jpg',
        images: ['/vesak.jpg'],
        tags: [],
        region: { name: 'Colombo & Western' },
        recommendations: [],
        nearbyPlaces: [],
        status: PublishStatus.DRAFT,
      },
    ]);

    const items = await service.findAllAdmin('event');

    expect(prisma.discoverContent.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { category: DiscoverContentCategory.EVENT },
      }),
    );
    expect(items[0]?.status).toBe('DRAFT');
  });

  it('rejects invalid recommendation kinds for cuisine', async () => {
    await expect(service.create({
      title: 'Kottu',
      description: 'Desc',
      discoverCategory: DiscoverContentCategory.CUISINE,
      regionId: 'region-1',
      recommendations: [{
        kind: DiscoverRecommendationKind.WHERE_TO_STAY,
        type: DiscoverRecommendationType.HOTEL,
        name: 'Some hotel',
      }],
    })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects invalid discover categories before querying Prisma', async () => {
    await expect(service.findAll('invalid')).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.discoverContent.findMany).not.toHaveBeenCalled();
  });

  it('throws for missing admin item', async () => {
    (prisma.discoverContent.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(service.findOneAdmin('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});
