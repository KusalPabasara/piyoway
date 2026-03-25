import { Module } from "@nestjs/common";
import { CacheModule } from "@nestjs/cache-manager";
import { PrismaModule } from "./prisma/prisma.module";
import { HealthModule } from "./modules/health/health.module";
import { ItineraryModule } from "./modules/itinerary/itinerary.module";
import { AuthModule } from "./modules/auth/auth.module";
import { AdminModule } from "./modules/admin/admin.module";
import { ContentModule } from "./modules/content/content.module";
import { ListingsModule } from "./modules/listings/listings.module";
import { ReviewsModule } from "./modules/reviews/reviews.module";
import { UsersModule } from "./modules/users/users.module";
import { ChatModule } from "./modules/chat/chat.module";
import { GuidesModule } from "./modules/guides/guides.module";
import { MetricsModule } from "./modules/metrics/metrics.module";
import { DiscoverModule } from "./modules/discover/discover.module";
import { WeatherModule } from "./modules/weather/weather.module";
import { APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { CacheHeadersInterceptor } from "./common/interceptors/cache-headers.interceptor";

@Module({
  imports: [
    CacheModule.register({
      isGlobal: true,
      ttl: 300_000,   // default 5 minutes
      max: 200,        // max LRU cache entries
    }),
    PrismaModule,
    HealthModule,
    ItineraryModule,
    AuthModule,
    AdminModule,
    ContentModule,
    ListingsModule,
    ReviewsModule,
    UsersModule,
    ChatModule,
    GuidesModule,
    MetricsModule,
    DiscoverModule,
    WeatherModule,
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60_000,
          limit: 120
        }
      ]
    })
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheHeadersInterceptor
    }
  ]
})
export class AppModule { }
