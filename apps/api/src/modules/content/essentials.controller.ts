import { Controller, Get, Query } from "@nestjs/common";
import { EssentialsService } from "./essentials.service";

@Controller("essentials")
export class EssentialsController {
    constructor(private readonly essentialsService: EssentialsService) { }

    @Get()
    async getEssentials(@Query("country") country: string) {
        if (!country) {
            throw new Error("Country is required");
        }
        return this.essentialsService.getEssentials(country);
    }
}
