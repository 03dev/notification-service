import { prisma } from "../../config/prisma.js";

class FollowRepository {
    createFollow = async (followerId: string, followingId: string) => {
        await prisma.follow.create({
            data: {
                followerId,
                followingId
            }
        });
    }

    deleteFollow = async (followerId: string, followingId: string) => {
        return await prisma.follow.deleteMany({
            where: {
                followerId,
                followingId
            }
        });
    }

    isAlreadyFollowing = async (followerId: string, followingId: string) => {
        return await prisma.follow.findFirst({
            where: {
                followerId,
                followingId
            }
        });
    }

    getFolowersByUserId = async (userId: string) => {
        return await prisma.follow.findMany({
            where: {
                followingId: userId
            }
        })
    }

    getFollowingByUserId = async (userId: string) => {
        return await prisma.follow.findMany({
            where: {
                followerId: userId
            }
        })
    }
}

export const followRepository = new FollowRepository();