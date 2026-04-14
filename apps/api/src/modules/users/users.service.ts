import { Injectable } from "@nestjs/common";
import { BudgetRange, ThemePreference, TravelStyle } from "@prisma/client";
import { CloudinaryAssetsService } from "../../common/services/cloudinary-assets.service";
import { PrismaService } from "../../prisma/prisma.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { UsersUploadService } from "./users-upload.service";

@Injectable()
export class UsersService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly usersUploadService: UsersUploadService,
        private readonly cloudinaryAssets: CloudinaryAssetsService,
    ) { }

    async getMe(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                profile: true,
                itineraries: {
                    orderBy: { createdAt: "desc" },
                    take: 10,
                    include: {
                        region: { select: { name: true, slug: true } },
                        _count: {
                            select: { items: true }
                        }
                    }
                }
            }
        });

        if (!user) {
            return null;
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { passwordHash: _passwordHash, ...result } = user;
        return result;
    }

    async updateProfile(userId: string, data: UpdateProfileDto) {
        const profileData = {
            fullName: data.fullName,
            country: data.country,
            profilePhotoUrl: data.profilePhotoUrl,
            coverPhotoUrl: data.coverPhotoUrl,
            travelStyle: data.travelStyle as TravelStyle | undefined,
            budgetRange: data.budgetRange as BudgetRange | undefined,
            themePreference: data.themePreference as ThemePreference | undefined,
            interests: data.interests,
            constraints: data.constraints,
        };

        return this.prisma.profile.upsert({
            where: { userId },
            update: profileData,
            create: { userId, ...profileData }
        });
    }

    async uploadProfilePhoto(userId: string, file: Express.Multer.File) {
        const existing = await this.prisma.profile.findUnique({
            where: { userId },
            select: { profilePhotoUrl: true },
        });

        const uploaded = await this.usersUploadService.uploadImage(
            file,
            "piyoway/users/profile",
            [{ width: 600, height: 600, crop: "limit" }],
        );

        await this.prisma.profile.upsert({
            where: { userId },
            update: { profilePhotoUrl: uploaded.url },
            create: { userId, profilePhotoUrl: uploaded.url },
        });

        if (existing?.profilePhotoUrl && existing.profilePhotoUrl !== uploaded.url) {
            await this.cloudinaryAssets.deleteByUrls([existing.profilePhotoUrl]);
        }

        return { url: uploaded.url };
    }

    async uploadCoverPhoto(userId: string, file: Express.Multer.File) {
        const existing = await this.prisma.profile.findUnique({
            where: { userId },
            select: { coverPhotoUrl: true },
        });

        const uploaded = await this.usersUploadService.uploadImage(
            file,
            "piyoway/users/cover",
            [{ width: 1800, height: 1000, crop: "limit" }],
        );

        await this.prisma.profile.upsert({
            where: { userId },
            update: { coverPhotoUrl: uploaded.url },
            create: { userId, coverPhotoUrl: uploaded.url },
        });

        if (existing?.coverPhotoUrl && existing.coverPhotoUrl !== uploaded.url) {
            await this.cloudinaryAssets.deleteByUrls([existing.coverPhotoUrl]);
        }

        return { url: uploaded.url };
    }
}
