import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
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
            return {
                success: true,
                data: { id: itinerary.id },
            };
        } catch (error) {
            console.error("ITINERARY CREATE ERROR: ", error);
            throw error;
        }
    }

    @Get()
    @ApiOperation({ summary: 'Get all saved itineraries for the current user' })
    async findAll(@CurrentUser() user: { id: string }) {
        // Basic implementation (no pagination for now to keep it simple, though spec allows ?page & limit)
        const itineraries = await this.itineraryService.findAllUserItineraries(user.id);
        return {
            success: true,
            data: itineraries,
        };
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
            return {
                success: true,
                data: { id: item.id },
            };
        } catch (error) {
            console.error("ITINERARY ADD ITEM ERROR: ", error);
            throw error;
        }
    }
}
