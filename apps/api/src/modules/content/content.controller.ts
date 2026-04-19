import { Controller, Get, Param, Query, UseInterceptors } from "@nestjs/common";
import { CacheInterceptor, CacheTTL } from "@nestjs/cache-manager";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { ContentService } from "./content.service";
import { PaginationQueryDto } from "./dto/pagination-query.dto";
import { PoiListQueryDto } from "./dto/poi-list-query.dto";

const isProduction = process.env.NODE_ENV === "production";
const regionsCacheTtl = isProduction ? 600_000 : 0;
const poisCacheTtl = isProduction ? 300_000 : 0;
const longCacheTtl = isProduction ? 600_000 : 0;
const regionsCacheControl = isProduction
  ? "public, max-age=300, stale-while-revalidate=600"
  : "no-store";
const poisCacheControl = isProduction
  ? "public, max-age=120, stale-while-revalidate=300"
  : "no-store";

@Controller()
@UseInterceptors(CacheInterceptor)
export class ContentController {
  constructor(private readonly contentService: ContentService) { }

  @Get("regions")
  @CacheTTL(regionsCacheTtl)
  @CacheControl(regionsCacheControl)
  listRegions() {
    return this.contentService.listRegions();
  }

  @Get("pois")
  @CacheTTL(poisCacheTtl)
  @CacheControl(poisCacheControl)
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
  @CacheTTL(poisCacheTtl)
  @CacheControl(poisCacheControl)
  listPois(@Param("slug") slug: string, @Query() query: PoiListQueryDto) {
    return this.contentService.listPoisByRegion(slug, query);
  }

  @Get("pois/:id/nearby-services")
  @CacheTTL(longCacheTtl)
  @CacheControl(regionsCacheControl)
  listNearbyServices(@Param("id") id: string) {
    return this.contentService.listNearbyServices(id);
  }

  @Get("pois/:id")
  @CacheTTL(poisCacheTtl)
  @CacheControl(poisCacheControl)
  getPoi(@Param("id") id: string) {
    return this.contentService.getPoiById(id);
  }

  @Get("regions/:slug/tips")
  @CacheTTL(longCacheTtl)
  @CacheControl(regionsCacheControl)
  listTips(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listTipsByRegion(slug, query);
  }

  @Get("regions/:slug/foods")
  @CacheTTL(longCacheTtl)
  @CacheControl(regionsCacheControl)
  listFoods(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listFoodsByRegion(slug, query);
  }

  @Get("regions/:slug/events")
  @CacheTTL(poisCacheTtl)
  @CacheControl(poisCacheControl)
  listEvents(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listEventsByRegion(slug, query);
  }
}
