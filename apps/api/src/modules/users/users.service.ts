import { Injectable } from "@nestjs/common";
import { BudgetRange, ThemePreference, TravelStyle } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";

@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService) { }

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
}
