import { postRepository } from "./post.repository";
import { userRepository } from "../user/user.repository";
import { BadRequestError } from "../../errors/BadRequestError";
import { CreatePostInput } from "./post.validator";
import { NotFoundError } from "../../errors/NotFoundError";

class PostService {
    async createPost(postData: CreatePostInput, userId: string) {
        const user = await userRepository.getUserById(userId);

        if (!user) {
            throw new NotFoundError("User not found");
        }

        const post = await postRepository.createPost(postData, userId);

        return post;
    }

    async getAllPosts() {
        return postRepository.getAllPosts();
    }

    async getPostById(postId: string) {
        const post = await postRepository.getPostById(postId);

        if (!post) {
            throw new NotFoundError("Post not exists.");
        }

        return post;
    }

    async deletePost(postId: string, userId: string) {
        const post = await postRepository.getPostById(postId);

        if (!post) {
            throw new NotFoundError("Post not exists.");
        }

        const result = await postRepository.deletePost(postId, userId);

        if (result.count === 0) {
            throw new BadRequestError("You cannot delete this post.");
        }
    }
}

export const postService = new PostService();