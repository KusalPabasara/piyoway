import { Controller, Get, Query, BadRequestException, InternalServerErrorException, UseInterceptors } from "@nestjs/common";
import { CacheInterceptor, CacheTTL } from "@nestjs/cache-manager";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { EssentialsService } from "./essentials.service";

@Controller("essentials")
@UseInterceptors(CacheInterceptor)
export class EssentialsController {
    constructor(private readonly essentialsService: EssentialsService) { }

    @Get()
    @CacheTTL(3_600_000) // 60 min — LLM call is expensive
    @CacheControl("public, max-age=1800, stale-while-revalidate=3600")
    async getEssentials(@Query("country") country: string) {
        if (!country) {
            throw new BadRequestException("Country query parameter is required");
        }
        try {
            return await this.essentialsService.getEssentials(country);
        } catch (error) {
            throw new InternalServerErrorException(
                `Failed to fetch essentials for ${country}: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
        }
    }

    @Get("emergency")
    async getEmergency() {
        return await this.essentialsService.getEmergencyContacts();
    }

    @Get("locations")
    async getLocations() {
        return await this.essentialsService.getKeyLocations();
    }

    @Get("phrases")
    async getPhrases() {
        return await this.essentialsService.getPhraseSets();
    }
}
