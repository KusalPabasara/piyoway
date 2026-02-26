import { Module } from "@nestjs/common";
import { ContentController } from "./content.controller";
import { ContentService } from "./content.service";
import { EssentialsController } from "./essentials.controller";
import { EssentialsService } from "./essentials.service";

@Module({
  controllers: [ContentController, EssentialsController],
  providers: [ContentService, EssentialsService]
})
export class ContentModule { }
