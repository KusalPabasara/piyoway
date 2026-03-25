import { Body, Controller, Headers, Post } from "@nestjs/common";
import { MetricsService } from "./metrics.service";

@Controller("metrics")
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Post("visits")
  trackVisit(@Body() body: { path?: unknown }, @Headers("user-agent") userAgent?: string) {
    const path = typeof body?.path === "string" ? body.path.trim() : "";

    if (!path) {
      return {
        id: null,
        createdAt: new Date(),
        skipped: true,
      };
    }

    return this.metricsService.trackVisit({ path }, userAgent);
  }
}
