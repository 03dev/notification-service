import { commentRepository } from "./comment.repository";
import { postRepository } from "../post/post.repository";
import { CreateCommnetInput } from "./comment.validator";
import { BadRequestError } from "../../errors/BadRequestError";
import { notificationService } from "../notification/notification.service";
import { NotFoundError } from "../../errors/NotFoundError";

class CommentService {
  async createComment(
    commentData: CreateCommnetInput,
    postId: string,
    userId: string,
  ) {
    const postExists = await postRepository.getPostById(postId);

    if (!postExists) {
      throw new BadRequestError("Post does not exist");
    }
    const comment = await commentRepository.createComment(
      commentData,
      postId,
      userId,
    );

    if (postExists.userId !== userId) {
      await notificationService.createNotificationIfNeeded(
        postExists.userId,
        comment.userId,
        "POST_COMMENT",
        "COMMENT",
        comment.id,
      );
    }

    return comment;
  }

  async getCommentsByPostId(id: string) {
    const postExists = await postRepository.getPostById(id);

    if (!postExists) {
      throw new BadRequestError("Post does not exist");
    }

    return await commentRepository.getCommentsByPostId(id);
  }

  async deleteComment(id: string, userId: string) {
    const commentExists = await commentRepository.getCommentById(id);

    if (!commentExists) {
      throw new NotFoundError("Comment does not exist or you are not authorized");
    }
    const result = await commentRepository.deleteComment(id, userId);

    if (result.count === 0) {
      throw new BadRequestError(
        "Comment does not exist or you are not authorized",
      );
    }

    return result;
  }
}

export const commentService = new CommentService();
