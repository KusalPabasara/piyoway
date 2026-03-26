import { Controller, Get, Param, Query } from "@nestjs/common";
import { ListingsQueryDto } from "./dto/listings-query.dto";
import { ListingsService } from "./listings.service";

@Controller()
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) { }

  @Get("regions/:slug/listings")
  listByRegion(@Param("slug") slug: string, @Query() query: ListingsQueryDto) {
    return this.listingsService.listByRegion(slug, query);
  }

  @Get("listings/:id")
  getById(@Param("id") id: string) {
    return this.listingsService.getById(id);
  }
}
