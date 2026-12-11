import { describe, it, expect, vi, beforeEach } from "vitest";

import { commentService } from "./comment.service";
import { commentRepository } from "./comment.repository";
import { postRepository } from "../post/post.repository";
import { notificationService } from "../notification/notification.service";
import { PostType } from "../../generated/prisma/enums";

vi.mock("./comment.repository", () => ({
  commentRepository: {
    createComment: vi.fn(),
    getCommentById: vi.fn(),
    getCommentsByPostId: vi.fn(),
    getCommentByIdAndUserId: vi.fn(),
    deleteComment: vi.fn(),
  },
}));

vi.mock("../post/post.repository", () => ({
  postRepository: {
    getPostById: vi.fn(),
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

const commentData = {
  content: "test material",
};

const createCommentData = {
  id: "comment-123",
  content: "test material",
  userId: "user-123",
  postId: "post-123",
};

const createdAt = new Date("2026-12-07T10:00:00Z");
const updatedAt = new Date("2026-12-07T10:00:00z");

describe("CommentService", () => {
  describe("createComment", () => {
    it("should successfully create a comment", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt,
        updatedAt,
      });

      vi.mocked(commentRepository.createComment).mockResolvedValue({
        id: "comment-123",
        content: commentData.content,
        postId: "post-123",
        userId: "user-321",
        createdAt,
      });

      await expect(
        commentService.createComment(commentData, "post-123", "user-321"),
      ).resolves.toEqual({
        id: "comment-123",
        content: "test material",
        postId: "post-123",
        userId: "user-321",
        createdAt,
      });

      expect(commentRepository.createComment).toHaveBeenCalledWith(
        commentData,
        "post-123",
        "user-321",
      );
    });
    it("should throw NotFoundError if post doesn't exists", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(
        commentService.createComment(commentData, "post-123", "user-123"),
      ).rejects.toThrow("Post does not exist");

      expect(commentRepository.createComment).not.toHaveBeenCalled();
    });
    it("should propagate an error if comment creation fails", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt,
        updatedAt,
      });

      vi.mocked(commentRepository.createComment).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(
        commentService.createComment(commentData, "post-123", "user-123"),
      ).rejects.toThrow("Database error");
    });
    it("should not create a notification if user commented on their own post", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt,
        updatedAt,
      });

      vi.mocked(commentRepository.createComment).mockResolvedValue({
        id: "comment-123",
        content: commentData.content,
        postId: "post-123",
        userId: "user-123",
        createdAt,
      });

      await expect(
        commentService.createComment(commentData, "post-123", "user-123"),
      ).resolves.toEqual({
        id: "comment-123",
        content: "test material",
        postId: "post-123",
        userId: "user-123",
        createdAt,
      });

      expect(
        notificationService.createNotificationIfNeeded,
      ).not.toHaveBeenCalled();
    });
    it("should create notification if user commented on another user", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt,
        updatedAt,
      });

      vi.mocked(commentRepository.createComment).mockResolvedValue({
        id: "comment-123",
        content: commentData.content,
        postId: "post-123",
        userId: "login-user-321",
        createdAt,
      });

      await expect(
        commentService.createComment(commentData, "post-123", "login-user-321"),
      ).resolves.toEqual({
        id: "comment-123",
        content: "test material",
        postId: "post-123",
        userId: "login-user-321",
        createdAt,
      });

      expect(
        notificationService.createNotificationIfNeeded,
      ).toHaveBeenCalledWith(
        "login-user-321",
        "user-123",
        "POST_COMMENT",
        "COMMENT",
        "comment-123",
      );
    });
    it("shouldn't create notification if comment creation fails", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-321",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt,
        updatedAt,
      });

      vi.mocked(commentRepository.createComment).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(
        commentService.createComment(commentData, "post-123", "user-123"),
      ).rejects.toThrow("Database error");

      expect(
        notificationService.createNotificationIfNeeded,
      ).not.toHaveBeenCalled();
    });
  });
  describe("getCommentsByPostId", () => {
    it("should successfully retrieves comments for a post", async () => {
      const commentLike = [
        {
          id: "comment-123",
          content: "test-material 1",
          postId: "post-123",
          userId: "user-321",
          createdAt,
        },
        {
          id: "comment-321",
          content: "test-material 2",
          postId: "post-123",
          userId: "user-432",
          createdAt,
        },
      ];
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt,
        updatedAt,
      });

      vi.mocked(commentRepository.getCommentsByPostId).mockResolvedValue(
        commentLike,
      );

      await expect(
        commentService.getCommentsByPostId("post-123"),
      ).resolves.toEqual(commentLike);

      expect(commentRepository.getCommentsByPostId).toHaveBeenCalledWith(
        "post-123",
      );
    });
    it("should throw NotFoundError if post doesn't exists", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(
        commentService.getCommentsByPostId("post-123"),
      ).rejects.toThrow("Post does not exist");

      expect(commentRepository.getCommentsByPostId).not.toHaveBeenCalled();
    });
    it("should return an empty array if there is no comment", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt,
        updatedAt,
      });

      vi.mocked(commentRepository.getCommentsByPostId).mockResolvedValue([]);

      await expect(
        commentService.getCommentsByPostId("post-123"),
      ).resolves.toEqual([]);

      expect(commentRepository.getCommentsByPostId).toHaveBeenCalledWith(
        "post-123",
      );
    });
    it("should propagate error if comment retrieving comment fails", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt,
        updatedAt,
      });

      vi.mocked(commentRepository.getCommentsByPostId).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(
        commentService.getCommentsByPostId("post-123"),
      ).rejects.toThrow("Database error");

      expect(commentRepository.getCommentsByPostId).toHaveBeenCalledWith(
        "post-123",
      );
    });
  });
  describe("deleteComment", () => {
    it("should successfully deleted the comment", async () => {
      vi.mocked(commentRepository.getCommentById).mockResolvedValue({
        id: "comment-321",
        content: "test-material 2",
        postId: "post-123",
        userId: "user-123",
        createdAt,
      });

      vi.mocked(commentRepository.deleteComment).mockResolvedValue({
        count: 1,
      });

      await expect(
        commentService.deleteComment("comment-321", "user-123"),
      ).resolves.toEqual({ count: 1 });

      expect(commentRepository.deleteComment).toHaveBeenCalledWith(
        "comment-321",
        "user-123",
      );
    });
    it("should throw NotFoundError if comment didn't exist", async () => {

      vi.mocked(commentRepository.getCommentById).mockResolvedValue(null);

      await expect(
        commentService.deleteComment("comment-321", "user-123"),
      ).rejects.toThrow("Comment does not exist or you are not authorized");

      expect(commentRepository.deleteComment).not.toHaveBeenCalled();
    });
    it("should throw error if user tries to delete someone else's comment", async () => {
      vi.mocked(commentRepository.getCommentById).mockResolvedValue({
        id: "comment-321",
        content: "test-material 2",
        postId: "post-123",
        userId: "user-123",
        createdAt,
      });
      vi.mocked(commentRepository.deleteComment).mockResolvedValue({
        count: 0,
      });

      await expect(
        commentService.deleteComment("comment-321", "user-321"),
      ).rejects.toThrow("Comment does not exist or you are not authorized");

      expect(commentRepository.deleteComment).toHaveBeenCalledWith(
        "comment-321",
        "user-321",
      );
    });
    it("should propagate error if deletion fails", async () => {
      vi.mocked(commentRepository.getCommentById).mockResolvedValue({
        id: "comment-321",
        content: "test-material 2",
        postId: "post-123",
        userId: "user-123",
        createdAt,
      });

      vi.mocked(commentRepository.deleteComment).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(
        commentService.deleteComment("comment-321", "user-123"),
      ).rejects.toThrow("Database error");

      expect(commentRepository.deleteComment).toHaveBeenCalledWith(
        "comment-321",
        "user-123",
      );
    });
  });
});
