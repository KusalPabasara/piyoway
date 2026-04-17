import { Module, NestModule, MiddlewareConsumer, RequestMethod } from "@nestjs/common";
import { CacheModule } from "@nestjs/cache-manager";
import { BotProtectionMiddleware } from "./common/middleware/bot-protection.middleware";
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
import { ThrottlerModule } from "@nestjs/throttler";
import { CacheHeadersInterceptor } from "./common/interceptors/cache-headers.interceptor";
import { CfThrottlerGuard } from "./common/guards/cf-throttler.guard";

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
        // "browse" — generous limit for tourists reading content
        { name: "browse", ttl: 60_000, limit: 200 },
        // "auth" — strict limit applied per-endpoint via @Throttle({ auth: ... })
        { name: "auth", ttl: 60_000, limit: 10 },
        // "write" — moderate limit for review/itinerary mutations
        { name: "write", ttl: 60_000, limit: 20 },
      ],
    })
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: CfThrottlerGuard
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheHeadersInterceptor
    }
  ]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(BotProtectionMiddleware)
      .forRoutes(
        // Public content routes — the ones scrapers target
        { path: "pois", method: RequestMethod.GET },
        { path: "pois/*path", method: RequestMethod.GET },
        { path: "regions", method: RequestMethod.GET },
        { path: "regions/*path", method: RequestMethod.GET },
        { path: "discover", method: RequestMethod.GET },
        { path: "discover/*path", method: RequestMethod.GET },
        { path: "listings", method: RequestMethod.GET },
        { path: "listings/*path", method: RequestMethod.GET },
        { path: "events", method: RequestMethod.GET },
        { path: "events/*path", method: RequestMethod.GET },
        { path: "essentials", method: RequestMethod.GET },
        { path: "essentials/*path", method: RequestMethod.GET },
      );
  }
}
