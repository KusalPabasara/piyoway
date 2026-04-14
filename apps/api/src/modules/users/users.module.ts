import { Module } from "@nestjs/common";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";
import { PrismaModule } from "../../prisma/prisma.module";
import { CloudinaryAssetsService } from "../../common/services/cloudinary-assets.service";
import { UsersUploadService } from "./users-upload.service";

@Module({
    imports: [PrismaModule],
    controllers: [UsersController],
    providers: [UsersService, UsersUploadService, CloudinaryAssetsService],
    exports: [UsersService]
})
export class UsersModule { }
