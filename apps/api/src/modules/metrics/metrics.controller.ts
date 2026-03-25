import { Body, Controller, Headers, Post } from "@nestjs/common";
import { MetricsService } from "./metrics.service";
import { TrackVisitDto } from "./dto/track-visit.dto";

@Controller("metrics")
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Post("visits")
  trackVisit(@Body() dto: TrackVisitDto, @Headers("user-agent") userAgent?: string) {
    return this.metricsService.trackVisit(dto, userAgent);
  }
}
