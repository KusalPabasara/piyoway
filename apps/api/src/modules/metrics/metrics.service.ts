import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { TrackVisitDto } from "./dto/track-visit.dto";

@Injectable()
export class MetricsService {
  constructor(private readonly prisma: PrismaService) {}

  async trackVisit(dto: TrackVisitDto, userAgent?: string) {
    return this.prisma.userVisit.create({
      data: {
        path: dto.path,
        userAgent,
      },
      select: {
        id: true,
        createdAt: true,
      },
    });
  }
}
