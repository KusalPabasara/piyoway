import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards, ParseIntPipe, DefaultValuePipe } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AdminService } from "./admin.service";

@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ─── Dashboard ───
  @Get("dashboard")
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get("system-stats")
  getSystemStats() {
    return this.adminService.getSystemStats();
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
  updateUserRole(@Param("id") id: string, @Body("role") role: UserRole) {
    return this.adminService.updateUserRole(id, role);
  }

  @Delete("users/:id")
  deleteUser(@Param("id") id: string) {
    return this.adminService.deleteUser(id);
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

  @Patch("pois/:id/toggle-status")
  togglePoiStatus(@Param("id") id: string) {
    return this.adminService.togglePoiStatus(id);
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

  // ─── Categories & Tags ───
  @Get("categories")
  listCategories() {
    return this.adminService.listCategories();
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
}

