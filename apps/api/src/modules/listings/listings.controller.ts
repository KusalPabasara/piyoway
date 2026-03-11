import { Controller, Get, Param, Query, UseInterceptors } from "@nestjs/common";
import { CacheInterceptor, CacheTTL } from "@nestjs/cache-manager";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { ListingsQueryDto } from "./dto/listings-query.dto";
import { ListingsService } from "./listings.service";

@Controller()
@UseInterceptors(CacheInterceptor)
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) { }

  @Get("regions/:slug/listings")
  @CacheTTL(300_000) // 5 min
  @CacheControl("public, max-age=120, stale-while-revalidate=300")
  listByRegion(@Param("slug") slug: string, @Query() query: ListingsQueryDto) {
    return this.listingsService.listByRegion(slug, query);
  }

  @Get("listings/:id")
  @CacheTTL(300_000) // 5 min
  @CacheControl("public, max-age=120, stale-while-revalidate=300")
  getById(@Param("id") id: string) {
    return this.listingsService.getById(id);
  }
}
