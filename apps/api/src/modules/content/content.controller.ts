import { Controller, Get, Param, Query, UseInterceptors } from "@nestjs/common";
import { CacheInterceptor, CacheTTL } from "@nestjs/cache-manager";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { ContentService } from "./content.service";
import { PaginationQueryDto } from "./dto/pagination-query.dto";
import { PoiListQueryDto } from "./dto/poi-list-query.dto";

@Controller()
@UseInterceptors(CacheInterceptor)
export class ContentController {
  constructor(private readonly contentService: ContentService) { }

  @Get("regions")
  @CacheTTL(600_000) // 10 min
  @CacheControl("public, max-age=300, stale-while-revalidate=600")
  listRegions() {
    return this.contentService.listRegions();
  }

  @Get("pois")
  @CacheTTL(300_000) // 5 min
  @CacheControl("public, max-age=120, stale-while-revalidate=300")
  listAllPois(
    @Query("category") category?: string,
    @Query("district") district?: string,
    @Query("highlighted") highlighted?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string,
  ) {
    return this.contentService.listAllPois({
      category,
      district,
      highlighted: highlighted === "true",
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get("regions/:slug/pois")
  @CacheTTL(300_000) // 5 min
  @CacheControl("public, max-age=120, stale-while-revalidate=300")
  listPois(@Param("slug") slug: string, @Query() query: PoiListQueryDto) {
    return this.contentService.listPoisByRegion(slug, query);
  }

  @Get("pois/:id/nearby-services")
  @CacheTTL(600_000) // 10 min
  @CacheControl("public, max-age=300, stale-while-revalidate=600")
  listNearbyServices(@Param("id") id: string) {
    return this.contentService.listNearbyServices(id);
  }

  @Get("pois/:id")
  @CacheTTL(300_000) // 5 min
  @CacheControl("public, max-age=120, stale-while-revalidate=300")
  getPoi(@Param("id") id: string) {
    return this.contentService.getPoiById(id);
  }

  @Get("regions/:slug/tips")
  @CacheTTL(600_000) // 10 min
  @CacheControl("public, max-age=300, stale-while-revalidate=600")
  listTips(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listTipsByRegion(slug, query);
  }

  @Get("regions/:slug/foods")
  @CacheTTL(600_000) // 10 min
  @CacheControl("public, max-age=300, stale-while-revalidate=600")
  listFoods(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listFoodsByRegion(slug, query);
  }

  @Get("regions/:slug/events")
  @CacheTTL(300_000) // 5 min
  @CacheControl("public, max-age=120, stale-while-revalidate=300")
  listEvents(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listEventsByRegion(slug, query);
  }
}
