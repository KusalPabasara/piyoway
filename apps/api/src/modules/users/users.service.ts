import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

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

    async updateProfile(userId: string, data: any) {
        return this.prisma.profile.upsert({
            where: { userId },
            update: data,
            create: { userId, ...data }
        });
    }
}
