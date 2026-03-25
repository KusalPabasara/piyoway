import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { TrackVisitDto } from "./dto/track-visit.dto";

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async trackVisit(dto: TrackVisitDto, userAgent?: string) {
    try {
      return await this.prisma.userVisit.create({
        data: {
          path: dto.path,
          userAgent,
        },
        select: {
          id: true,
          createdAt: true,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown visit tracking error";
      this.logger.warn(`Visit tracking skipped for "${dto.path}": ${message}`);

      return {
        id: null,
        createdAt: new Date(),
        skipped: true,
      };
    }
  }
}
