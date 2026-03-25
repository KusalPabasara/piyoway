import { Injectable, Logger } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { TrackVisitDto } from "./dto/track-visit.dto";

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);
  private hasLoggedMissingVisitTable = false;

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
      const isMissingVisitTable = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021";
      if (isMissingVisitTable) {
        if (!this.hasLoggedMissingVisitTable) {
          this.logger.warn("Visit tracking skipped because UserVisit table is missing in the current database.");
          this.hasLoggedMissingVisitTable = true;
        }
      } else {
        this.logger.warn(`Visit tracking skipped for "${dto.path}": ${message}`);
      }

      return {
        id: null,
        createdAt: new Date(),
        skipped: true,
      };
    }
  }
}
