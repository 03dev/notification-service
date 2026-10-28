import { prisma } from "../../config/prisma.js";
import { PostSchemaInput } from "./post.validator.js";

class PostRepository {
    createPost = async (postData: PostSchemaInput, userId: string) => {
        return prisma.post.create({
            data: {
                ...postData,
                userId
            }
        });
    }

    getAllPosts = async () => {
        return prisma.post.findMany({
            orderBy: {
                createdAt: "desc"
            }
        });
    }

    getAllPostsbyUserId = async (userId: string) => {
        return prisma.post.findMany({
            where: {
                userId
            },
            orderBy: {
                createdAt: "desc"
            }
        }); 
    }

    getPostById = async (postId: string) => {
        return prisma.post.findUnique({
            where: {
                id: postId
            }
        });
    }

    updatePost = async (postId: string, postData: PostSchemaInput, userId: string) => {
        return prisma.post.updateMany({
            where: {
                id: postId,
                userId
            },
            data: {
                ...postData
            }
        });
    }

    deletePost = async (postId: string, userId: string) => {
        return prisma.post.deleteMany({
            where: {
                id: postId,
                userId
            }
        });
    }
}

export const postRepository = new PostRepository();