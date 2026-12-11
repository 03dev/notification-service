import { prisma } from "../../config/prisma.js";
import { CreateCommnetInput } from "./comment.validator.js";

class CommentRepository {
    createComment = async (commentData: CreateCommnetInput, postId: string, userId: string) => {
        return await prisma.comment.create({
            data: {
                ...commentData,
                postId,
                userId
            }
        });
    }

    getCommentById = async (id: string) => {
        return prisma.comment.findFirst({
            where: {
                id
            }
        });
    }

    getCommentsByPostId = async (id: string) => {
        return  prisma.comment.findMany({
            where: {
                postId: id
            }
        });
    }

    deleteComment = async (id: string, userId: string) => {
        return await prisma.comment.deleteMany({
            where: {
                id,
                userId
            }
        });
    }

    getCommentByIdAndUserId = async (id: string, userId: string) => {
        return await prisma.comment.findFirst({
            where: {
                id,
                userId
            }
        });
    }
}

export const commentRepository = new CommentRepository();