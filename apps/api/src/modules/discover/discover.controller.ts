import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards, UseInterceptors } from "@nestjs/common";
import { CacheInterceptor, CacheTTL } from "@nestjs/cache-manager";
import { PublishStatus, UserRole } from "@prisma/client";
import { Roles } from "../../common/decorators/roles.decorator";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { DiscoverService } from "./discover.service";
import { ListDiscoverItemsDto } from "./dto/list-discover-items.dto";
import { UpsertDiscoverItemDto } from "./dto/upsert-discover-item.dto";

@Controller()
export class DiscoverController {
  constructor(private readonly discoverService: DiscoverService) {}

  @Get("discover")
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(300_000)
  @CacheControl("public, max-age=120, stale-while-revalidate=300")
  listPublic(
    @Query("category") category?: ListDiscoverItemsDto["category"],
    @Query("highlighted") highlighted?: string,
    @Query("q") q?: string,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    return this.discoverService.listPublic({
      category,
      highlighted: highlighted === undefined ? undefined : highlighted === "true",
      q,
      page,
      limit,
    });
  }

  @Get("discover/:slug")
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(300_000)
  @CacheControl("public, max-age=120, stale-while-revalidate=300")
  getPublicBySlug(@Param("slug") slug: string) {
    return this.discoverService.getPublicBySlug(slug);
  }

  @Get("admin/discover")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  listAdmin(
    @Query("category") category?: ListDiscoverItemsDto["category"],
    @Query("status") status?: ListDiscoverItemsDto["status"],
    @Query("q") q?: string,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    return this.discoverService.listAdmin({ category, status, q, page, limit });
  }

  @Get("admin/discover/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  getAdminById(@Param("id") id: string) {
    return this.discoverService.getAdminById(id);
  }

  @Get("admin/discover/slug/:slug")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  getAdminBySlug(@Param("slug") slug: string) {
    return this.discoverService.getAdminBySlug(slug);
  }

  @Post("admin/discover")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  create(@Body() dto: UpsertDiscoverItemDto) {
    return this.discoverService.create(dto);
  }

  @Patch("admin/discover/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  update(@Param("id") id: string, @Body() dto: UpsertDiscoverItemDto) {
    return this.discoverService.update(id, dto);
  }

  @Delete("admin/discover/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  delete(@Param("id") id: string) {
    return this.discoverService.delete(id);
  }

  @Patch("admin/discover/:id/status")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  setStatus(@Param("id") id: string, @Body("status") status: PublishStatus) {
    return this.discoverService.setStatus(id, status);
  }
}
