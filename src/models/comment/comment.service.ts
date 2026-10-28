import { commentRepository } from "./comment.repository";
import { postRepository } from "../post/post.repository";
import { CreateCommnetInput } from "./comment.validator";
import { BadRequestError } from "../../errors/BadRequestError";
import { notificationService } from "../notification/notification.service";

class CommentService {
    async createComment(commentData: CreateCommnetInput, postId: string, userId: string) {
        const postExists = await postRepository.getPostById(postId);

        if(!postExists) {
            throw new BadRequestError("Post does not exist.");
        }
        const comment = await commentRepository.createComment(commentData, postId, userId);

        await notificationService.createNotificationIfNeeded(
            comment.userId,
            userId,
            "COMMENT_LIKE",
            "COMMENT",
            comment.id
        )

        return comment;
    }

    async getCommentsByPostId(id: string) {
        const postExists = await postRepository.getPostById(id);

        if(!postExists) {
            throw new BadRequestError("Post does not exist.");
        }

        return await commentRepository.getCommentsByPostId(id);
    }

    async deleteComment(id: string, userId: string) {
        const commentExists = await commentRepository.getCommentByIdAndUserId(id, userId);

        if(!commentExists) {
            throw new BadRequestError("Comment does not exist or you are not authorized to delete this comment.");
        }

        await commentRepository.deleteComment(id, userId);
    }
}

export const commentService = new CommentService();