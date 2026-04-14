import { Body, Controller, Get, Patch, Post, UploadedFile, UseGuards, Request, UseInterceptors } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { FileInterceptor } from "@nestjs/platform-express";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { UsersService } from "./users.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";

@Controller("users")
@CacheControl("private, no-cache, no-store")
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @UseGuards(AuthGuard("jwt"))
    @Get("me")
    async getMe(@Request() req: any) {
        return this.usersService.getMe(req.user.id);
    }

    @UseGuards(AuthGuard("jwt"))
    @Patch("profile")
    async updateProfile(@Request() req: any, @Body() data: UpdateProfileDto) {
        return this.usersService.updateProfile(req.user.id, data);
    }

    @UseGuards(AuthGuard("jwt"))
    @Post("profile/photo")
    @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 5 * 1024 * 1024 } }))
    async uploadProfilePhoto(@Request() req: any, @UploadedFile() file: Express.Multer.File) {
        return this.usersService.uploadProfilePhoto(req.user.id, file);
    }

    @UseGuards(AuthGuard("jwt"))
    @Post("profile/cover")
    @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 8 * 1024 * 1024 } }))
    async uploadCoverPhoto(@Request() req: any, @UploadedFile() file: Express.Multer.File) {
        return this.usersService.uploadCoverPhoto(req.user.id, file);
    }
}
