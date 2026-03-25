import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { UserRole, PublishStatus } from "@prisma/client";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { CreateGuideApplicationDto } from "./dto/create-guide-application.dto";
import { GuidesService } from "./guides.service";
import { ListGuideApplicationsDto } from "./dto/list-guide-applications.dto";
import { ReviewGuideApplicationDto } from "./dto/review-guide-application.dto";
import { UpsertGuideDto } from "./dto/upsert-guide.dto";
import { ListAdminGuidesDto } from "./dto/list-admin-guides.dto";

@Controller()
export class GuidesController {
  constructor(private readonly guidesService: GuidesService) {}

  @Post("guides/apply")
  apply(@Body() dto: CreateGuideApplicationDto) {
    return this.guidesService.submitApplication(dto);
  }

  @Get("admin/guide-applications")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  listApplications(
    @Query("status") status?: ListGuideApplicationsDto["status"],
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    return this.guidesService.listApplications({ status, page, limit });
  }

  @Patch("admin/guide-applications/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  reviewApplication(
    @Param("id") id: string,
    @Body() dto: ReviewGuideApplicationDto,
    @CurrentUser() user: { email: string },
  ) {
    return this.guidesService.reviewApplication(id, dto, user.email);
  }

  @Get("admin/guides")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  listGuides(
    @Query("status") status?: ListAdminGuidesDto["status"],
    @Query("regionSlug") regionSlug?: string,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    return this.guidesService.listGuides({ status, regionSlug, page, limit });
  }

  @Post("admin/guides")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  createGuide(@Body() dto: UpsertGuideDto) {
    return this.guidesService.createGuide(dto);
  }

  @Patch("admin/guides/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  updateGuide(@Param("id") id: string, @Body() dto: UpsertGuideDto) {
    return this.guidesService.updateGuide(id, dto);
  }

  @Delete("admin/guides/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  deleteGuide(@Param("id") id: string) {
    return this.guidesService.deleteGuide(id);
  }

  @Patch("admin/guides/:id/status")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  updateGuideStatus(@Param("id") id: string, @Body("status") status: PublishStatus) {
    return this.guidesService.setGuideStatus(id, status);
  }
}
