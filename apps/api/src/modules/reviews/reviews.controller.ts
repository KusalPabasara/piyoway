import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards, UseInterceptors } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { CacheInterceptor, CacheTTL } from "@nestjs/cache-manager";
import { UserRole } from "@prisma/client";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { CreateReviewDto } from "./dto/create-review.dto";
import { ListReviewsDto } from "./dto/list-reviews.dto";
import { ModerateReviewDto } from "./dto/moderate-review.dto";
import { ReportReviewDto } from "./dto/report-review.dto";
import { ReviewsService } from "./reviews.service";

@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) { }

  @Post("reviews")
  @UseGuards(JwtAuthGuard)
  @Throttle({ write: { limit: 5, ttl: 300_000 } })
  createReview(@CurrentUser() user: { id: string }, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(user, dto);
  }

  @Get("reviews")
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(60_000) // 1 min — user-generated content
  @CacheControl("public, max-age=30, stale-while-revalidate=60")
  listReviews(@Query() query: ListReviewsDto) {
    return this.reviewsService.list(query);
  }

  @Post("reviews/:id/report")
  @UseGuards(JwtAuthGuard)
  @Throttle({ write: { limit: 10, ttl: 300_000 } })
  reportReview(
    @CurrentUser() user: { id: string },
    @Param("id") reviewId: string,
    @Body() dto: ReportReviewDto
  ) {
    return this.reviewsService.report(user, reviewId, dto.reason);
  }

  @Get("admin/review-reports")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  listReviewReports(@Query("page") page = "1", @Query("limit") limit = "20") {
    return this.reviewsService.listReports(Number(page), Number(limit));
  }

  @Patch("admin/reviews/:id/status")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  moderateReview(@Param("id") reviewId: string, @Body() dto: ModerateReviewDto) {
    return this.reviewsService.moderateReview(reviewId, dto.status);
  }
}
