import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PublishStatus, ReviewStatus, ReviewTargetType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { ListReviewsDto } from "./dto/list-reviews.dto";

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: { id: string }, dto: CreateReviewDto) {
    await this.ensureTargetExists(dto.targetType, dto.targetId);

    const created = await this.prisma.review.create({
      data: {
        userId: user.id,
        targetType: dto.targetType,
        targetId: dto.targetId,
        rating: dto.rating,
        text: dto.text,
        status: ReviewStatus.VISIBLE
      },
      select: {
        id: true,
        targetType: true,
        targetId: true,
        rating: true,
        text: true,
        status: true,
        createdAt: true
      }
    });

    if (dto.targetType === ReviewTargetType.LISTING) {
      await this.refreshListingRating(dto.targetId);
    }

    return created;
  }

  async list(query: ListReviewsDto) {
    await this.ensureTargetExists(query.targetType, query.targetId);
    const skip = (query.page - 1) * query.limit;

    const where = {
      targetType: query.targetType,
      targetId: query.targetId,
      status: ReviewStatus.VISIBLE
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          rating: true,
          text: true,
          status: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              email: true
            }
          }
        }
      }),
      this.prisma.review.count({ where })
    ]);

    return {
      targetType: query.targetType,
      targetId: query.targetId,
      page: query.page,
      limit: query.limit,
      total,
      items
    };
  }

  async report(user: { id: string }, reviewId: string, reason: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) {
      throw new NotFoundException("Review not found");
    }

    return this.prisma.reviewReport.create({
      data: {
        reviewId,
        userId: user.id,
        reason
      },
      select: {
        id: true,
        reviewId: true,
        reason: true,
        createdAt: true
      }
    });
  }

  async listReports(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.reviewReport.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          reason: true,
          createdAt: true,
          review: {
            select: {
              id: true,
              targetType: true,
              targetId: true,
              rating: true,
              text: true,
              status: true
            }
          },
          user: {
            select: {
              id: true,
              email: true
            }
          }
        }
      }),
      this.prisma.reviewReport.count()
    ]);

    return {
      page,
      limit,
      total,
      items
    };
  }

  async moderateReview(reviewId: string, status: ReviewStatus) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) {
      throw new NotFoundException("Review not found");
    }

    const updated = await this.prisma.review.update({
      where: { id: reviewId },
      data: { status },
      select: {
        id: true,
        status: true,
        updatedAt: true
      }
    });

    if (review.targetType === ReviewTargetType.LISTING) {
      await this.refreshListingRating(review.targetId);
    }

    return updated;
  }

  private async refreshListingRating(listingId: string) {
    const aggregate = await this.prisma.review.aggregate({
      where: {
        targetType: ReviewTargetType.LISTING,
        targetId: listingId,
        status: ReviewStatus.VISIBLE,
      },
      _avg: { rating: true },
      _count: { _all: true },
    });

    const nextRating = aggregate._count._all > 0 && typeof aggregate._avg.rating === "number"
      ? Number(aggregate._avg.rating.toFixed(1))
      : null;

    await this.prisma.listing.update({
      where: { id: listingId },
      data: { rating: nextRating },
    });
  }

  private async ensureTargetExists(targetType: ReviewTargetType, targetId: string) {
    if (targetType === ReviewTargetType.POI) {
      const poi = await this.prisma.pOI.findFirst({
        where: { id: targetId, status: PublishStatus.PUBLISHED },
        select: { id: true }
      });
      if (!poi) {
        throw new BadRequestException("Invalid POI target");
      }
      return;
    }

    if (targetType === ReviewTargetType.LISTING) {
      const listing = await this.prisma.listing.findFirst({
        where: { id: targetId, status: PublishStatus.PUBLISHED },
        select: { id: true }
      });
      if (!listing) {
        throw new BadRequestException("Invalid listing target");
      }
      return;
    }

    throw new BadRequestException("Unsupported review target type");
  }
}
