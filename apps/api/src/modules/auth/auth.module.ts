import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { PrismaModule } from "../../prisma/prisma.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { GoogleStrategy } from "./strategies/google.strategy";
import { FacebookStrategy } from "./strategies/facebook.strategy";
import { TurnstileService } from "../../common/services/turnstile.service";
import { OtpService } from "../../common/services/otp.service";

@Module({
  imports: [
    PrismaModule,
    PassportModule,
    JwtModule.register({
      global: false
    })
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, GoogleStrategy, FacebookStrategy, TurnstileService, OtpService],
  exports: [AuthService]
})
export class AuthModule { }
