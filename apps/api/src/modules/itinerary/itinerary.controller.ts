import { Controller, Post, Get, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ItineraryService } from './itinerary.service';
import { CreateItineraryDto } from './dto/create-itinerary.dto';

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
}
