import { Body, Controller, Get, Patch, UseGuards, Request } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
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
}
