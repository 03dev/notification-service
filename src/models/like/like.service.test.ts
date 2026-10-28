import { describe, it, expect, vi, beforeEach } from "vitest";

import { likeService } from "./like.service";
import { postRepository } from "../post/post.repository";
import { likeRepository } from "./like.repository";
import { PostType } from "@prisma/client";
import { notificationService } from "../notification/notification.service";

vi.mock("../post/post.repository", () => ({
  postRepository: {
    getPostById: vi.fn(),
  },
}));

vi.mock("./like.repository", () => ({
  likeRepository: {
    getLikeByPostIdAndUserId: vi.fn(),
    createLike: vi.fn(),
    deleteLike: vi.fn(),
    getLikeByPostId: vi.fn(),
  },
}));

vi.mock("../notification/notification.service", () => ({
  notificationService: {
    createNotificationIfNeeded: vi.fn(),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("LikeService", () => {
  describe("likePost", () => {
    it("should throw NotFoundError if the post doesn't exist", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(likeService.likePost("post-123", "use-123")).rejects.toThrow(
        "Post not exists.",
      );

      expect(likeRepository.createLike).not.toHaveBeenCalled();
    });

    it("should throw ConflictError because post is already liked", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "xyz",
        imageUrl: null,
        videoUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      vi.mocked(likeRepository.getLikeByPostIdAndUserId).mockResolvedValue({
        id: "like-123",
        postId: "post-123",
        userId: "user-123",
        createdAt: new Date(),
      });

      await expect(
        likeService.likePost("post-123", "user-123"),
      ).rejects.toThrow("You have already liked this post");

      expect(likeRepository.createLike).not.toHaveBeenCalled();
    });

    it("should create like after checking that user didn't like the post", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "xyz",
        imageUrl: null,
        videoUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      vi.mocked(likeRepository.getLikeByPostIdAndUserId).mockResolvedValue(
        null,
      );

      vi.mocked(likeRepository.createLike).mockResolvedValue();

      await expect(
        likeService.likePost("post-123", "user-123"),
      ).resolves.toBeUndefined();

      expect(likeRepository.createLike).toHaveBeenCalledWith(
        "post-123",
        "user-123",
      );
    });

    it("should create a notification when another user likes the post", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "owner-123",
        postType: PostType.TEXT,
        content: "xyz",
        imageUrl: null,
        videoUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      vi.mocked(likeRepository.getLikeByPostIdAndUserId).mockResolvedValue(
        null,
      );

      await likeService.likePost("post-123", "user-123");

      expect(
        notificationService.createNotificationIfNeeded,
      ).toHaveBeenCalledWith(
        "owner-123",
        "user-123",
        "POST_LIKE",
        "POST",
        "post-123",
      );
    });

    it("shouldn't create notification when user likes their own post", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123", // Post owner
        postType: PostType.TEXT,
        content: "xyz",
        imageUrl: null,
        videoUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      vi.mocked(likeRepository.getLikeByPostIdAndUserId).mockResolvedValue(
        null,
      );

      await likeService.likePost("post-123", "user-123"); // Same user

      expect(
        notificationService.createNotificationIfNeeded,
      ).not.toHaveBeenCalled();
    });
  });
});
