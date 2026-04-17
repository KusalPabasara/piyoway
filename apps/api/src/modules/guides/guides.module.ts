import { Module } from "@nestjs/common";
import { GuidesController } from "./guides.controller";
import { GuidesService } from "./guides.service";
import { GuidesUploadService } from "./guides-upload.service";

@Module({
  controllers: [GuidesController],
  providers: [GuidesService, GuidesUploadService],
  exports: [GuidesService],
})
export class GuidesModule {}
