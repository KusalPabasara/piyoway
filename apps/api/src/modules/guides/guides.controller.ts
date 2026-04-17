import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { UserRole, PublishStatus } from "@prisma/client";
import { FileInterceptor } from "@nestjs/platform-express";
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
import { CreateGuideRequestDto } from "./dto/create-guide-request.dto";
import { ListGuideRequestsDto } from "./dto/list-guide-requests.dto";
import { ReviewGuideRequestDto } from "./dto/review-guide-request.dto";
import { CreateServiceApplicationDto } from "./dto/create-service-application.dto";
import { ListingType } from "@prisma/client";
import { GuidesUploadService } from "./guides-upload.service";

@Controller()
export class GuidesController {
  constructor(
    private readonly guidesService: GuidesService,
    private readonly guidesUploadService: GuidesUploadService,
  ) {}

  @Post("services/upload-image")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 5 * 1024 * 1024 } }))
  uploadServiceImage(
    @UploadedFile() file: Express.Multer.File,
    @Query("folder") folder?: string,
  ) {
    return this.guidesUploadService.uploadImage(file, folder || "piyoway/services/applications");
  }

  @Post("guides/apply")
  apply(@Body() dto: CreateGuideApplicationDto) {
    return this.guidesService.submitApplication(dto);
  }

  @Post("services/transport/apply")
  applyTransport(@Body() dto: CreateServiceApplicationDto) {
    return this.guidesService.submitTransportApplication(dto);
  }

  @Post("services/hotels/apply")
  applyHotels(@Body() dto: CreateServiceApplicationDto) {
    return this.guidesService.submitHotelApplication(dto);
  }

  @Post("services/restaurants/apply")
  applyRestaurants(@Body() dto: CreateServiceApplicationDto) {
    return this.guidesService.submitRestaurantApplication(dto);
  }

  @Get("guides/me")
  @UseGuards(JwtAuthGuard)
  getMyGuideProfile(@CurrentUser() user: { id: string; email: string }) {
    return this.guidesService.getMyGuideProfile(user);
  }

  @Post("guides/me/requests")
  @UseGuards(JwtAuthGuard)
  createMyGuideRequest(
    @CurrentUser() user: { id: string; email: string },
    @Body() dto: CreateGuideRequestDto,
  ) {
    return this.guidesService.createGuideRequest(user, dto);
  }

  @Delete("guides/me/requests/:id")
  @UseGuards(JwtAuthGuard)
  cancelMyGuideRequest(@CurrentUser() user: { id: string }, @Param("id") id: string) {
    return this.guidesService.cancelGuideRequest(user, id);
  }

  @Get("admin/guide-applications")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  listApplications(
    @Query("status") status?: ListGuideApplicationsDto["status"],
    @Query("serviceType") serviceType?: ListGuideApplicationsDto["serviceType"],
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    return this.guidesService.listApplications({ status, serviceType, page, limit });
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

  @Get("admin/guide-requests")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  listGuideRequests(
    @Query("type") type?: ListGuideRequestsDto["type"],
    @Query("status") status?: ListGuideRequestsDto["status"],
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    return this.guidesService.listGuideRequests({ type, status, page, limit });
  }

  @Patch("admin/guide-requests/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  reviewGuideRequest(
    @Param("id") id: string,
    @Body() dto: ReviewGuideRequestDto,
    @CurrentUser() user: { email: string },
  ) {
    return this.guidesService.reviewGuideRequest(id, dto, user.email);
  }

  @Get("admin/YourServices")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  listGuides(
    @Query("status") status?: ListAdminGuidesDto["status"],
    @Query("type") type?: ListingType,
    @Query("regionSlug") regionSlug?: string,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    return this.guidesService.listGuides({ status, type, regionSlug, page, limit });
  }

  @Post("admin/YourServices")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  createGuide(@Body() dto: UpsertGuideDto) {
    return this.guidesService.createGuide(dto);
  }

  @Patch("admin/YourServices/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  updateGuide(@Param("id") id: string, @Body() dto: UpsertGuideDto) {
    return this.guidesService.updateGuide(id, dto);
  }

  @Delete("admin/YourServices/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  deleteGuide(@Param("id") id: string) {
    return this.guidesService.deleteGuide(id);
  }

  @Patch("admin/YourServices/:id/status")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  updateGuideStatus(@Param("id") id: string, @Body("status") status: PublishStatus) {
    return this.guidesService.setGuideStatus(id, status);
  }
}
