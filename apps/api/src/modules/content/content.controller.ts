import { Controller, Get, Param, Query } from "@nestjs/common";
import { ContentService } from "./content.service";
import { PaginationQueryDto } from "./dto/pagination-query.dto";
import { PoiListQueryDto } from "./dto/poi-list-query.dto";

@Controller()
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get("regions")
  listRegions() {
    return this.contentService.listRegions();
  }

  @Get("regions/:slug/pois")
  listPois(@Param("slug") slug: string, @Query() query: PoiListQueryDto) {
    return this.contentService.listPoisByRegion(slug, query);
  }

  @Get("pois/:id")
  getPoi(@Param("id") id: string) {
    return this.contentService.getPoiById(id);
  }

  @Get("regions/:slug/tips")
  listTips(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listTipsByRegion(slug, query);
  }

  @Get("regions/:slug/foods")
  listFoods(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listFoodsByRegion(slug, query);
  }

  @Get("regions/:slug/events")
  listEvents(@Param("slug") slug: string, @Query() query: PaginationQueryDto) {
    return this.contentService.listEventsByRegion(slug, query);
  }
}
