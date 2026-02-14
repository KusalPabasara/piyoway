import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { HealthModule } from "./modules/health/health.module";
import { ItineraryModule } from "./modules/itinerary/itinerary.module";

@Module({
  imports: [PrismaModule, HealthModule, ItineraryModule]
})
export class AppModule {}
