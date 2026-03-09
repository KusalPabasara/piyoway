import { Controller, Get, Query, BadRequestException, InternalServerErrorException } from "@nestjs/common";
import { EssentialsService } from "./essentials.service";

@Controller("essentials")
export class EssentialsController {
    constructor(private readonly essentialsService: EssentialsService) { }

    @Get()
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
}
