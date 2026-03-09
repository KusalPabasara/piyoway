import { Module } from "@nestjs/common";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { UploadService } from "./upload.service";
import { PrismaModule } from "../../prisma/prisma.module";

@Module({
  imports: [PrismaModule],
  controllers: [AdminController],
  providers: [AdminService, UploadService, JwtAuthGuard, RolesGuard]
})
export class AdminModule {}
