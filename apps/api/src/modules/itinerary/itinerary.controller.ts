import { Controller, Post, Get, Delete, Patch, Body, Param, UseGuards, Query, ConflictException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ItineraryService } from './itinerary.service';
import { CreateItineraryDto, UpdateItineraryDto, UpdateItineraryItemDto } from './dto/create-itinerary.dto';

@ApiTags('Itineraries')
@Controller('itineraries')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ItineraryController {
    constructor(private readonly itineraryService: ItineraryService) { }

    @Post()
    @ApiOperation({ summary: 'Save a new itinerary (trip cart)' })
    async create(
        @CurrentUser() user: { id: string },
        @Body() dto: CreateItineraryDto,
    ) {
        try {
            const itinerary = await this.itineraryService.create(user.id, dto);
            // Return just the data - interceptor wraps with { success, data }
            return { id: itinerary.id };
        } catch (error) {
            console.error("ITINERARY CREATE ERROR: ", error);
            throw error;
        }
    }

    @Get()
    @ApiOperation({ summary: 'Get all saved itineraries for the current user' })
    async findAll(@CurrentUser() user: { id: string }) {
        // Return raw data - interceptor wraps it
        return await this.itineraryService.findAllUserItineraries(user.id);
    }

    @Delete('all')
    @ApiOperation({ summary: 'Delete all itineraries for the current user' })
    async deleteAll(@CurrentUser() user: { id: string }) {
        await this.itineraryService.deleteAllUserItineraries(user.id);
        return { message: 'All itineraries deleted' };
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a specific itinerary' })
    async delete(
        @CurrentUser() user: { id: string },
        @Param('id') id: string,
    ) {
        await this.itineraryService.deleteItinerary(user.id, id);
        return { message: 'Itinerary deleted' };
    }

    @Post(':id/items')
    @ApiOperation({ summary: 'Add an item (POI) to an existing itinerary' })
    async addItem(
        @CurrentUser() user: { id: string },
        @Param('id') id: string,
        @Body() dto: import('./dto/create-itinerary.dto').CreateItineraryItemDto,
    ) {
        try {
            const item = await this.itineraryService.addItem(user.id, id, dto);
            return { id: item.id };
        } catch (error) {
            console.error("ITINERARY ADD ITEM ERROR: ", error);
            throw error;
        }
    }

    @Delete(':id/items/:itemId')
    @ApiOperation({ summary: 'Delete an item from an itinerary' })
    async deleteItem(
        @CurrentUser() user: { id: string },
        @Param('id') id: string,
        @Param('itemId') itemId: string,
    ) {
        await this.itineraryService.deleteItem(user.id, id, itemId);
        return { message: 'Item deleted' };
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update an existing itinerary' })
    async update(
        @CurrentUser() user: { id: string },
        @Param('id') id: string,
        @Body() dto: UpdateItineraryDto,
    ) {
        // Check for duplicate title if title is being updated
        if (dto.title) {
            const isDuplicate = await this.itineraryService.checkDuplicateTitle(user.id, dto.title, id);
            if (isDuplicate) {
                throw new ConflictException(`A trip with the name "${dto.title}" already exists`);
            }
        }
        const itinerary = await this.itineraryService.updateItinerary(user.id, id, dto);
        return { id: itinerary.id, title: itinerary.title, daysCount: itinerary.daysCount };
    }

    @Patch(':id/items/:itemId')
    @ApiOperation({ summary: 'Update an item in an itinerary (day, time, order)' })
    async updateItem(
        @CurrentUser() user: { id: string },
        @Param('id') id: string,
        @Param('itemId') itemId: string,
        @Body() dto: UpdateItineraryItemDto,
    ) {
        const item = await this.itineraryService.updateItem(user.id, id, itemId, dto);
        return { 
            id: item.id, 
            dayNumber: item.dayNumber, 
            timeBlock: item.timeBlock,
            sortOrder: item.sortOrder 
        };
    }

    @Get('check-duplicate')
    @ApiOperation({ summary: 'Check if a trip name already exists for the user' })
    async checkDuplicate(
        @CurrentUser() user: { id: string },
        @Query('title') title: string,
        @Query('excludeId') excludeId?: string,
    ) {
        const isDuplicate = await this.itineraryService.checkDuplicateTitle(user.id, title, excludeId);
        return { isDuplicate };
    }
}
