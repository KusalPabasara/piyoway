import { Body, Controller, Get, Patch, UseGuards, Request } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @UseGuards(AuthGuard("jwt"))
    @Get("me")
    async getMe(@Request() req: any) {
        return this.usersService.getMe(req.user.id);
    }

    @UseGuards(AuthGuard("jwt"))
    @Patch("profile")
    async updateProfile(@Request() req: any, @Body() data: any) {
        return this.usersService.updateProfile(req.user.id, data);
    }
}
