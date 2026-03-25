import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards, ParseIntPipe, DefaultValuePipe, UseInterceptors, UploadedFile, Request } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { UserRole } from "@prisma/client";
import { Roles } from "../../common/decorators/roles.decorator";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AdminService } from "./admin.service";
import { UploadService } from "./upload.service";
import { CreateEmergencyContactDto, UpdateEmergencyContactDto } from "./dto/emergency-contact.dto";
import { CreateKeyLocationDto, UpdateKeyLocationDto } from "./dto/key-location.dto";
import { CreatePhraseSetDto, UpdatePhraseSetDto } from "./dto/phrase-set.dto";

@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
@CacheControl("private, no-cache, no-store")
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly uploadService: UploadService,
  ) { }

  // ─── Dashboard ───
  @Get("dashboard")
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get("system-stats")
  getSystemStats() {
    return this.adminService.getSystemStats();
  }

  // ─── Upload ───
  @Post("upload")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 5 * 1024 * 1024 } }))
  uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Body("folder") folder?: string,
  ) {
    return this.uploadService.uploadImage(file, folder || "piyoway/pois");
  }

  // ─── Users ───
  @Get("users")
  listUsers(
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query("search") search?: string,
    @Query("role") role?: string,
  ) {
    return this.adminService.listUsers(page, limit, search, role);
  }

  @Get("users/:id")
  getUser(@Param("id") id: string) {
    return this.adminService.getUser(id);
  }

  @Patch("users/:id/role")
  updateUserRole(@Param("id") id: string, @Body("role") role: UserRole, @Request() req: any) {
    return this.adminService.updateUserRole(id, role, req.user);
  }

  @Delete("users/:id")
  deleteUser(@Param("id") id: string, @Request() req: any) {
    return this.adminService.deleteUser(id, req.user);
  }

  // ─── POIs ───
  @Get("pois")
  listPois(
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query("search") search?: string,
    @Query("status") status?: string,
    @Query("category") categorySlug?: string,
  ) {
    return this.adminService.listPois(page, limit, search, status, categorySlug);
  }

  // ─── Nearby Services (must be before pois/:id to avoid route conflict) ───
  @Get("pois/:id/nearby-services")
  listNearbyServices(@Param("id") poiId: string) {
    return this.adminService.listNearbyServices(poiId);
  }

  @Post("pois/:id/nearby-services")
  createNearbyService(@Param("id") poiId: string, @Body() data: any) {
    return this.adminService.createNearbyService(poiId, data);
  }

  @Patch("pois/:id/toggle-status")
  togglePoiStatus(@Param("id") id: string) {
    return this.adminService.togglePoiStatus(id);
  }

  @Get("pois/:id")
  getPoi(@Param("id") id: string) {
    return this.adminService.getPoi(id);
  }

  @Post("pois")
  createPoi(@Body() data: any) {
    return this.adminService.createPoi(data);
  }

  @Patch("pois/:id")
  updatePoi(@Param("id") id: string, @Body() data: any) {
    return this.adminService.updatePoi(id, data);
  }

  @Delete("pois/:id")
  deletePoi(@Param("id") id: string) {
    return this.adminService.deletePoi(id);
  }

  @Patch("nearby-services/:id")
  updateNearbyService(@Param("id") id: string, @Body() data: any) {
    return this.adminService.updateNearbyService(id, data);
  }

  @Delete("nearby-services/:id")
  deleteNearbyService(@Param("id") id: string) {
    return this.adminService.deleteNearbyService(id);
  }

  // ─── Reviews ───
  @Get("reviews")
  listReviews(
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query("status") status?: string,
  ) {
    return this.adminService.listReviews(page, limit, status);
  }

  @Patch("reviews/:id/moderate")
  moderateReview(@Param("id") id: string, @Body("action") action: 'VISIBLE' | 'HIDDEN') {
    return this.adminService.moderateReview(id, action);
  }

  @Delete("reviews/:id")
  deleteReview(@Param("id") id: string) {
    return this.adminService.deleteReview(id);
  }

  // ─── Categories, Tags & Regions ───
  @Get("categories")
  listCategories() {
    return this.adminService.listCategories();
  }

  @Get("regions")
  listRegions() {
    return this.adminService.listRegions();
  }

  @Get("tags")
  listTags() {
    return this.adminService.listTags();
  }

  // ─── Itineraries ───
  @Get("itineraries")
  listItineraries(
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.adminService.listItineraries(page, limit);
  }

  // ─── Essentials Management ───

  @Get("essentials/emergency")
  listEmergencyContacts() {
    return this.adminService.listEmergencyContacts();
  }

  @Post("essentials/emergency")
  createEmergencyContact(@Body() dto: CreateEmergencyContactDto) {
    return this.adminService.createEmergencyContact(dto);
  }

  @Patch("essentials/emergency/:id")
  updateEmergencyContact(@Param("id") id: string, @Body() dto: UpdateEmergencyContactDto) {
    return this.adminService.updateEmergencyContact(id, dto);
  }

  @Delete("essentials/emergency/:id")
  deleteEmergencyContact(@Param("id") id: string) {
    return this.adminService.deleteEmergencyContact(id);
  }

  @Get("essentials/locations")
  listKeyLocations() {
    return this.adminService.listKeyLocations();
  }

  @Post("essentials/locations")
  createKeyLocation(@Body() dto: CreateKeyLocationDto) {
    return this.adminService.createKeyLocation(dto);
  }

  @Patch("essentials/locations/:id")
  updateKeyLocation(@Param("id") id: string, @Body() dto: UpdateKeyLocationDto) {
    return this.adminService.updateKeyLocation(id, dto);
  }

  @Delete("essentials/locations/:id")
  deleteKeyLocation(@Param("id") id: string) {
    return this.adminService.deleteKeyLocation(id);
  }

  @Get("essentials/phrases")
  listPhraseSets() {
    return this.adminService.listPhraseSets();
  }

  @Post("essentials/phrases")
  createPhraseSet(@Body() dto: CreatePhraseSetDto) {
    return this.adminService.createPhraseSet(dto);
  }

  @Patch("essentials/phrases/:id")
  updatePhraseSet(@Param("id") id: string, @Body() dto: UpdatePhraseSetDto) {
    return this.adminService.updatePhraseSet(id, dto);
  }

  @Delete("essentials/phrases/:id")
  deletePhraseSet(@Param("id") id: string) {
    return this.adminService.deletePhraseSet(id);
  }
}

