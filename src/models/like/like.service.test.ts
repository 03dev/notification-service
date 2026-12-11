import { describe, it, expect, vi, beforeEach } from "vitest";

import { likeService } from "./like.service";
import { postRepository } from "../post/post.repository";
import { likeRepository } from "./like.repository";
import { PostType } from "../../generated/prisma/enums";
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
    getLikesByPostId: vi.fn(),
  },
}));

vi.mock("../notification/notification.service", () => ({
  notificationService: {
    createNotificationIfNeeded: vi.fn(),
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
});

describe("LikeService", () => {
  describe("likePost", () => {
    it("should throw NotFoundError if the post doesn't exist", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(likeService.likePost("post-123", "use-123")).rejects.toThrow(
        "Post not exists",
      );

      expect(likeRepository.createLike).not.toHaveBeenCalled();
    });

    it("should throw ConflictError because post is already liked", async () => {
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
      const mockLike = {
        id: "like-123",
        postId: "post-123",
        userId: "user-123",
        createdAt: new Date(),
      };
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

      vi.mocked(likeRepository.createLike).mockResolvedValue(mockLike);

      await expect(
        likeService.likePost("post-123", "user-123"),
      ).resolves.toEqual(mockLike);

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

      vi.mocked(likeRepository.createLike).mockResolvedValue({
        id: "like-123",
        userId: "user-123",
        postId: "post-123",
        createdAt: new Date(),
      });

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
      const mockLime = {
        id: "like-123",
        userId: "user-123",
        postId: "post-123",
        createdAt: new Date()
      }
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

      vi.mocked(likeRepository.createLike).mockResolvedValue(mockLime);

      await expect(
        likeService.likePost("post-123", "user-123"),
      ).resolves.toEqual(mockLime);

      expect(
        notificationService.createNotificationIfNeeded,
      ).not.toHaveBeenCalled();
    });

    it("should propagate the error if like creation fails", async () => {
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

      vi.mocked(likeRepository.createLike).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(
        likeService.likePost("post-123", "user-123"),
      ).rejects.toThrow("Database error");
    });
    it("should propagate the error if notification creation fails", async () => {
      const mockLike = {
        id: "like-123",
        postId: "post-123",
        userId: "user-123",
        createdAt: new Date(),
      };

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

      vi.mocked(likeRepository.createLike).mockResolvedValue(mockLike);

      vi.mocked(
        notificationService.createNotificationIfNeeded,
      ).mockRejectedValue(new Error("Notification creation failed"));

      await expect(
        likeService.likePost("post-123", "user-123"),
      ).rejects.toThrow("Notification creation failed");

      expect(likeRepository.createLike).toHaveBeenCalledWith(
        "post-123",
        "user-123",
      );
    });
  });
  describe("unlike post", () => {
    it("should throw not NotFoundError if post didn't exits", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(
        likeService.unlikePost("post-123", "user-123"),
      ).rejects.toThrow("Post not exists");

      expect(likeRepository.deleteLike).not.toHaveBeenCalled();
    });

    it("should throw conflict error as user isn't like the post", async () => {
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

      await expect(
  likeService.unlikePost("post-123", "user-123"),
).rejects.toThrow("You haven't liked this post");

      expect(likeRepository.deleteLike).not.toHaveBeenCalled();
    });

    it("should unlike successfully", async () => {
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

      vi.mocked(likeRepository.getLikeByPostIdAndUserId).mockResolvedValue({
        id: "like-123",
        userId: "user-123",
        postId: "post-123",
        createdAt: new Date(),
      });

      vi.mocked(likeRepository.deleteLike).mockResolvedValue({ count: 1 });

      await expect(
        likeService.unlikePost("post-123", "user-123"),
      ).resolves.toEqual({ count: 1 });

      expect(likeRepository.deleteLike).toHaveBeenCalledWith(
        "post-123",
        "user-123",
      );
    });
    it("should propagate the error if deleting the like fails", async () => {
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

      vi.mocked(likeRepository.getLikeByPostIdAndUserId).mockResolvedValue({
  id: "like-123",
  userId: "user-123",
  postId: "post-123",
  createdAt: new Date(),
});

      vi.mocked(likeRepository.deleteLike).mockRejectedValue(
        new Error("Database Error"),
      );

      await expect(
        likeService.unlikePost("post-123", "user-123"),
      ).rejects.toThrow("Database Error");
    });
  });
  describe("getLikeByPost", () => {
    it("should throw NotFoundError if post didn't exist", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(likeService.getLikeByPost("post-123")).rejects.toThrow(
        "Post not exists",
      );

      expect(likeRepository.getLikesByPostId).not.toHaveBeenCalled();
    });

    it("should retrieve like successfully", async () => {
      const mockLikes = [
        {
          id: "like-1",
          userId: "user-1",
          postId: "post-123",
          createdAt: new Date(),
        },
        {
          id: "like-2",
          userId: "user-2",
          postId: "post-123",
          createdAt: new Date(),
        },
      ];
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
      vi.mocked(likeRepository.getLikesByPostId).mockResolvedValue(mockLikes);

      await expect(likeService.getLikeByPost("post-123")).resolves.toEqual(
        mockLikes,
      );

      expect(likeRepository.getLikesByPostId).toHaveBeenCalledWith("post-123");
    });
    it("should return an empty array if the post has no likes", async () => {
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

      vi.mocked(likeRepository.getLikesByPostId).mockResolvedValue([]);

      await expect(likeService.getLikeByPost("post-123")).resolves.toEqual([]);

      expect(likeRepository.getLikesByPostId).toHaveBeenCalledWith("post-123");
    });
    it("should propagate the error if retrieving likes fails", async () => {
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

      vi.mocked(likeRepository.getLikesByPostId).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(likeService.getLikeByPost("post-123")).rejects.toThrow(
        "Database error",
      );
    });
  });
});
