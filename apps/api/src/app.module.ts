import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { HealthModule } from "./modules/health/health.module";
import { ItineraryModule } from "./modules/itinerary/itinerary.module";
import { AuthModule } from "./modules/auth/auth.module";
import { AdminModule } from "./modules/admin/admin.module";
import { ContentModule } from "./modules/content/content.module";

@Module({
  imports: [PrismaModule, HealthModule, ItineraryModule, AuthModule, AdminModule, ContentModule]
})
export class AppModule {}
