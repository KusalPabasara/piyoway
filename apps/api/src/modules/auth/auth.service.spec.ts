import { ConflictException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { UserRole } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { TurnstileService } from "../../common/services/turnstile.service";
import { OtpService } from "../../common/services/otp.service";
import { AuthService } from "./auth.service";

jest.mock("bcrypt", () => ({
  hash: jest.fn().mockResolvedValue("hashed-password"),
  compare: jest.fn().mockResolvedValue(true)
}));

describe("AuthService", () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalAdminOtpBypass = process.env.ADMIN_OTP_BYPASS;

  const prisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn()
    },
    refreshToken: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn()
    }
  } as unknown as PrismaService;

  const jwtService = {
    sign: jest.fn(),
    verify: jest.fn()
  } as unknown as JwtService;

  const turnstile = {
    verify: jest.fn().mockResolvedValue(true)
  } as unknown as TurnstileService;

  const otpService = {
    sendOtp: jest.fn(),
    verifyOtp: jest.fn()
  } as unknown as OtpService;

  const service = new AuthService(prisma, jwtService, turnstile, otpService);

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NODE_ENV = originalNodeEnv;
    if (originalAdminOtpBypass === undefined) {
      delete process.env.ADMIN_OTP_BYPASS;
    } else {
      process.env.ADMIN_OTP_BYPASS = originalAdminOtpBypass;
    }
  });

  it("should reject duplicate registration", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: "u1" });

    await expect(
      service.register({ name: "Test User", email: "test@example.com", password: "Password123" })
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it("should reject login when user does not exist", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(service.login({ email: "missing@example.com", password: "Password123" })).rejects.toBeInstanceOf(
      UnauthorizedException
    );
  });

  it("should reject invalid refresh token", async () => {
    (jwtService.verify as jest.Mock).mockImplementation(() => {
      throw new Error("invalid");
    });

    await expect(service.refresh("bad-token")).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("should return auth response on successful login", async () => {
    const user = {
      id: "u1",
      email: "test@example.com",
      passwordHash: "hashed-password",
      role: UserRole.TOURIST
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(user);
    (jwtService.sign as jest.Mock).mockReturnValueOnce("access").mockReturnValueOnce("refresh");
    (prisma.refreshToken.create as jest.Mock).mockResolvedValue({ id: "r1" });

    const result = await service.login({ email: "test@example.com", password: "Password123" });

    if ('requiresOtp' in result) throw new Error("Expected auth response, got OTP step");
    expect(result.accessToken).toBe("access");
    expect(result.refreshToken).toBe("refresh");
    expect(result.user.email).toBe("test@example.com");
  });

  it("should bypass OTP for admin logins only outside production when enabled", async () => {
    process.env.NODE_ENV = "development";
    process.env.ADMIN_OTP_BYPASS = "true";

    const user = {
      id: "u1",
      email: "admin@example.com",
      passwordHash: "hashed-password",
      role: UserRole.ADMIN
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(user);
    (jwtService.sign as jest.Mock).mockReturnValueOnce("access").mockReturnValueOnce("refresh");
    (prisma.refreshToken.create as jest.Mock).mockResolvedValue({ id: "r1" });

    const result = await service.login({ email: "admin@example.com", password: "Password123" });

    if ('requiresOtp' in result) throw new Error("Expected auth response, got OTP step");
    expect(otpService.sendOtp).not.toHaveBeenCalled();
    expect(result.user.email).toBe("admin@example.com");
  });

  it("should still require OTP in production even if the bypass flag is set", async () => {
    process.env.NODE_ENV = "production";
    process.env.ADMIN_OTP_BYPASS = "true";

    const user = {
      id: "u1",
      email: "admin@example.com",
      passwordHash: "hashed-password",
      role: UserRole.ADMIN
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(user);
    (otpService.sendOtp as jest.Mock).mockResolvedValue(undefined);
    (jwtService.sign as jest.Mock).mockReturnValue("otp-session");

    const result = await service.login({ email: "admin@example.com", password: "Password123" });

    expect('requiresOtp' in result).toBe(true);
    expect(otpService.sendOtp).toHaveBeenCalledWith("u1", "admin@example.com");
  });
});
