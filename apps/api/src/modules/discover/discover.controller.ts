import { Controller, Get, Post, Patch, Delete, Param, Query, Body, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { DiscoverService } from './discover.service';
import { DiscoverQueryDto } from './dto/discover-query.dto';
import { CreateDiscoverItemDto, UpdateDiscoverItemDto } from './dto/discover-item.dto';

@Controller('discover')
export class DiscoverController {
  constructor(private readonly discoverService: DiscoverService) {}

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  async findAllAdmin(@Query() query: DiscoverQueryDto) {
    return this.discoverService.findAllAdmin(query.category);
  }

  @Get('admin/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  async findOneAdmin(@Param('id') id: string) {
    return this.discoverService.findOneAdmin(id);
  }

  // Public endpoints
  @Get()
  async findAll(@Query() query: DiscoverQueryDto) {
    return this.discoverService.findAll(query.category);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.discoverService.findOne(id);
  }

  // Admin endpoints
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  async create(@Body() dto: CreateDiscoverItemDto) {
    return this.discoverService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  async update(@Param('id') id: string, @Body() dto: UpdateDiscoverItemDto) {
    return this.discoverService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  async delete(@Param('id') id: string) {
    return this.discoverService.delete(id);
  }
}
