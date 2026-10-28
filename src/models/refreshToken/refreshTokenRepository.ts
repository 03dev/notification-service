import { prisma } from "../../config/prisma";
import { env } from "../../config/env";
import { parseExpiryMs } from "../../utils/token.utils"

export class RefreshTokenRepository {
    async createRefreshToken(userId: string, hashedToken: string, tokenId: string) {
        return prisma.refreshToken.create({
            data: {
                id: tokenId,
                token: hashedToken,
                userId: userId,
                expiresAt: new Date(Date.now() + parseExpiryMs(env.REFRESH_TOKEN_EXPIRES_IN)),
            },
            select: {
                id: true,
                userId: true,
                expiresAt: true,
            },
        });
    }

    async findRefreshToken(tokenId: string) {
        return prisma.refreshToken.findUnique({
            where: {
                id: tokenId,
            },
            select: {
                id: true,
                token: true,
                userId: true,
                expiresAt: true,
            }
        });
    }

    async deleteRefreshToken(tokenId: string) {
        return prisma.refreshToken.delete({
            where: {
                id: tokenId,
            }
        });
    }

    async deleteRefreshTokensByUserId(userId: string) {
        return prisma.refreshToken.deleteMany({
            where: {
                userId: userId,
            }
        });
    }

    async deleteExpiredRefreshTokens() {
        return prisma.refreshToken.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                }
            }
        });
    }
} 

export const refreshTokenRepository = new RefreshTokenRepository();