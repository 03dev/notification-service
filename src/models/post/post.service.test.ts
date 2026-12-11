import { describe, it, expect, vi, beforeEach } from "vitest";
import { postService } from "./post.service";
import { postRepository } from "./post.repository";
import { userRepository } from "../user/user.repository";
import { PostType } from "../../generated/prisma/enums";

vi.mock("./post.repository", () => ({
  postRepository: {
    createPost: vi.fn(),
    getAllPosts: vi.fn(),
    getAllPostsByUserId: vi.fn(),
    getPostById: vi.fn(),
    updatePost: vi.fn(),
    deletePost: vi.fn(),
  },
}));

vi.mock("../user/user.repository", () => ({
  userRepository: {
    getUserById: vi.fn(),
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
});

const createPostData = {
  id: "post-123",
  userId: "user-123",
  postType: PostType.TEXT,
  content: "test-material",
  imageUrl: null,
  videoUrl: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("PostService", () => {
  describe("createPost", () => {
    it("should throw NotFoundError if user isn't exist", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(null);

      await expect(
        postService.createPost(
          {
            postType: PostType.TEXT,
            content: "test material",
          },
          "user-123",
        ),
      ).rejects.toThrow("User not found");

      expect(postRepository.createPost).not.toHaveBeenCalled();
    });
    it("should create post successfully", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "test-user-123",
        email: "test@mail.com",
      });

      vi.mocked(postRepository.createPost).mockResolvedValue(createPostData);

      await expect(
        postService.createPost(
          {
            postType: PostType.TEXT,
            content: "test material",
          },
          "user-123",
        ),
      ).resolves.toEqual(createPostData);

      expect(postRepository.createPost).toHaveBeenCalledWith(
        {
          postType: PostType.TEXT,
          content: "test material",
        },
        "user-123",
      );
    });
    it("should propate the error if post creation fails", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "test-user-123",
        email: "test@mail.com",
      });

      vi.mocked(postRepository.createPost).mockRejectedValue(
        new Error("Database error"),
      );
      await expect(
        postService.createPost(
          {
            postType: PostType.TEXT,
            content: "test material",
          },
          "user-123",
        ),
      ).rejects.toThrow("Database error");
    });
  });
  describe("getAllPosts", () => {
    it("should return post if exist", async () => {
      const postLike = [
        {
          id: "post-123",
          userId: "user-123",
          postType: PostType.TEXT,
          content: "test-material",
          imageUrl: null,
          videoUrl: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "post-321",
          userId: "user-123",
          postType: PostType.TEXT,
          content: "test-material",
          imageUrl: null,
          videoUrl: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      vi.mocked(postRepository.getAllPosts).mockResolvedValue(postLike);

      await expect(postService.getAllPosts()).resolves.toEqual(postLike);

      expect(postRepository.getAllPosts).toHaveBeenCalled();
    });
    it("should return an empty array if no post exists", async () => {
      vi.mocked(postRepository.getAllPosts).mockResolvedValue([]);

      await expect(postService.getAllPosts()).resolves.toEqual([]);

      expect(postRepository.getAllPosts).toHaveBeenCalled();
    });
  });
  describe("getPostById", () => {
    it("should return the post if exist", async () => {
      const postLike = {
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      vi.mocked(postRepository.getPostById).mockResolvedValue(postLike);
      await expect(postService.getPostById("post-123")).resolves.toEqual(
        postLike,
      );
      expect(postRepository.getPostById).toHaveBeenCalledWith("post-123");
    });
    it("should return NotFoundError if post not exists", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(postService.getPostById("post-123")).rejects.toThrow(
        "Post not exists",
      );

      expect(postRepository.getPostById).toHaveBeenCalledWith("post-123");
    });
  });
  describe("deletePost", () => {
    it("should throw NotFoundError if post doesn't exist", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(
        postService.deletePost("post-123", "user-123"),
      ).rejects.toThrow("Post not exists.");

      expect(postRepository.deletePost).not.toHaveBeenCalled();
    });
    it("should delete post successfully", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "user-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      vi.mocked(postRepository.deletePost).mockResolvedValue({ count: 1 });

      await expect(
        postService.deletePost("post-123", "user-123"),
      ).resolves.toBeUndefined();

      expect(postRepository.deletePost).toHaveBeenCalledWith(
        "post-123",
        "user-123",
      );
    });
    it("should throw BadRequestError if user doesn't own the post", async () => {
      vi.mocked(postRepository.getPostById).mockResolvedValue({
        id: "post-123",
        userId: "owner-123",
        postType: PostType.TEXT,
        content: "test-material",
        imageUrl: null,
        videoUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      vi.mocked(postRepository.deletePost).mockResolvedValue({ count: 0 });

      await expect(
        postService.deletePost("post-123", "user-123"),
      ).rejects.toThrow("You cannot delete this post.");

      expect(postRepository.deletePost).toHaveBeenCalledWith(
        "post-123",
        "user-123",
      );
    });
  });
});
