import { Controller, Get, Param, Query } from "@nestjs/common";
import { SkipThrottle } from "@nestjs/throttler";
import { ListingsQueryDto } from "./dto/listings-query.dto";
import { ListingsService } from "./listings.service";

@Controller()
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) { }

  @Get("regions/:slug/listings")
  @SkipThrottle({ browse: true, auth: true, write: true })
  listByRegion(@Param("slug") slug: string, @Query() query: ListingsQueryDto) {
    return this.listingsService.listByRegion(slug, query);
  }

  @Get("listings/:id")
  @SkipThrottle({ browse: true, auth: true, write: true })
  getById(@Param("id") id: string) {
    return this.listingsService.getById(id);
  }
}
