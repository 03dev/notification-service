import { prisma } from "../../config/prisma.js";

class LikeRepository {
    createLike = async (postId: string, userId: string) => {
        return await prisma.like.create({
            data: {
                postId,
                userId
            }
        });
    }

    getLikesByPostId = async (postId: string) => {
        return await prisma.like.findMany({
            where:{
                postId
            }
        });
    }

    deleteLike = async (postId: string, userId: string) => {
        return await prisma.like.deleteMany({
            where: {
                postId,
                userId
            }
        });
    }

    getLikeByPostIdAndUserId = async (postId: string, userId: string) => {
        return await prisma.like.findFirst({
            where: {
                postId,
                userId
            }
        });
    }
}

export const likeRepository = new LikeRepository();