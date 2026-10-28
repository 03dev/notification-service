import { likeRepository } from "./like.repository";
import { postRepository } from "../post/post.repository";
import { NotFoundError } from "../../errors/NotFoundError";
import { ConflictError } from "../../errors/ConflictError";
import { notificationService } from "../notification/notification.service";

class LikeService {
  async likePost(postId: string, userId: string) {
    const post = await postRepository.getPostById(postId);

    if (!post) {
      throw new NotFoundError("Post not exists.");
    }

    const existingLike = await likeRepository.getLikeByPostIdAndUserId(
      postId,
      userId,
    );

    if (existingLike) {
      throw new ConflictError("You have already liked this post");
    }

    const like = await likeRepository.createLike(postId, userId);

    if (post.userId !== userId) {
      await notificationService.createNotificationIfNeeded(
        post.userId,
        userId,
        "POST_LIKE",
        "POST",
        postId,
      );
    }

    return like;
  }

  async unlikePost(postId: string, userId: string) {
    const post = await postRepository.getPostById(postId);

    if (!post) {
      throw new NotFoundError("Post not exists");
    }

    const existingLike = await likeRepository.getLikeByPostIdAndUserId(
      postId,
      userId,
    );

    if (!existingLike) {
      throw new ConflictError("You haven't liked this post.");
    }

    return likeRepository.deleteLike(postId, userId);
  }

  async getLikeByPost(postId: string) {
    const post = await postRepository.getPostById(postId);

    if (!post) {
      throw new NotFoundError("Post not exists.");
    }

    return likeRepository.getLikesByPostId(postId);
  }
}

export const likeService = new LikeService();
