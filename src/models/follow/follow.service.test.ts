import { describe, it, expect, vi, beforeEach } from "vitest";

import { followService } from "./follow.service";
import { userRepository } from "../user/user.repository";
import { notificationService } from "../notification/notification.service";
import { followRepository } from "./follow.repository";

vi.mock("./follow.repository", () => ({
  followRepository: {
    createFollow: vi.fn(),
    deleteFollow: vi.fn(),
    isAlreadyFollowing: vi.fn(),
    getFolowersByUserId: vi.fn(),
    getFollowingByUserId: vi.fn(),
  },
}));

vi.mock("../user/user.repository", () => ({
  userRepository: {
    getUserById: vi.fn(),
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

describe("FollowService", () => {
  // Follow Service Test Cases
  describe("followUser", () => {
    it("should throw NotFoundError if user doesn't exist", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(null);

      await expect(
        followService.followUser("user-123", "login-user-123"),
      ).rejects.toThrow("User not found");

      expect(followRepository.createFollow).not.toHaveBeenCalled();
    });

    it("should prevent users from following themselves", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      await expect(
        followService.followUser("user-123", "user-123"),
      ).rejects.toThrow("User can not follow themself");

      expect(followRepository.createFollow).not.toHaveBeenCalled();
    });

    it("should throw an error if user is already following", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.isAlreadyFollowing).mockResolvedValue({
        id: "user-123",
        createdAt: new Date(),
        followerId: "login-user-123",
        followingId: "user-123",
      });

      await expect(
        followService.followUser("user-123", "login-user-123"),
      ).rejects.toThrow("User is already following");

      expect(followRepository.createFollow).not.toHaveBeenCalled();
    });

    it("should create a follow relationhip", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.isAlreadyFollowing).mockResolvedValue(null);

      await expect(
        followService.followUser("user-123", "login-user-123"),
      ).resolves.toBeUndefined();

      expect(followRepository.createFollow).toHaveBeenCalledWith(
        "login-user-123",
        "user-123",
      );
    });

    it("should crate a notification after a successful follow creation", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.isAlreadyFollowing).mockResolvedValue(null);

      await expect(
        followService.followUser("user-123", "login-user-123"),
      ).resolves.toBeUndefined();

      expect(followRepository.createFollow).toHaveBeenCalledWith(
        "login-user-123",
        "user-123",
      );

      expect(
        notificationService.createNotificationIfNeeded,
      ).toHaveBeenCalledWith(
        "user-123",
        "login-user-123",
        "USER_FOLLOW",
        "USER",
        "user-123",
      );
    });

    it("should not create a notification when a user tries to follow themselves", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      await expect(
        followService.followUser("user-123", "user-123"),
      ).rejects.toThrow("User can not follow themself");

      expect(
        notificationService.createNotificationIfNeeded,
      ).not.toHaveBeenCalled();
    });

    it("should propagate an error if follow creation fails", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.isAlreadyFollowing).mockResolvedValue(null);

      vi.mocked(followRepository.createFollow).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(
        followService.followUser("user-123", "login-user-123"),
      ).rejects.toThrow("Database error");

      expect(
        notificationService.createNotificationIfNeeded,
      ).not.toHaveBeenCalled();
    });
  });
  // Unfollow Service Test Cases
  describe("UnfollowService", () => {
    it("should return NotFoundError is user didn't exist", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(null);

      await expect(
        followService.unfollowUser("user-123", "login-user-123"),
      ).rejects.toThrow("User not found");

      expect(followRepository.deleteFollow).not.toHaveBeenCalled();
    });

    it("should throw BadReuestError as user isn't following the target user", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.isAlreadyFollowing).mockResolvedValue(null);

      await expect(
        followService.unfollowUser("user-123", "login-user-123"),
      ).rejects.toThrow("You are not following this user");

      expect(followRepository.deleteFollow).not.toHaveBeenCalled();
    });

    it("should not create a notification if unfollowUser", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.isAlreadyFollowing).mockResolvedValue({
        id: "follow-123",
        createdAt: new Date(),
        followerId: "login-user-123",
        followingId: "user-123",
      });

      vi.mocked(followRepository.deleteFollow).mockResolvedValue({
        count: 1,
      });

      await expect(
        followService.unfollowUser("user-123", "login-user-123"),
      ).resolves.toEqual({count: 1});

      expect(followRepository.deleteFollow).toHaveBeenCalledWith(
        "login-user-123",
        "user-123",
      );

      expect(
        notificationService.createNotificationIfNeeded,
      ).not.toHaveBeenCalled();
    });

    it("should unfollow successfully", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.isAlreadyFollowing).mockResolvedValue({
        id: "follow-123",
        createdAt: new Date(),
        followerId: "login-user-123",
        followingId: "user-123",
      });

      await expect(
        followService.unfollowUser("user-123", "login-user-123"),
      ).resolves.toEqual({count: 1});

      expect(followRepository.deleteFollow).toHaveBeenCalledWith(
        "login-user-123",
        "user-123",
      );
    });

    it("should propagate the error if deleting the follow relationship fails", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.isAlreadyFollowing).mockResolvedValue({
        followerId: "login-user-123",
        followingId: "user-123",
      } as any);

      vi.mocked(followRepository.deleteFollow).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(
        followService.unfollowUser("user-123", "login-user-123"),
      ).rejects.toThrow("Database error");
    });
  });
  //  Get Follow Data Test Cases
  describe("get follow data", () => {
    describe("getFollowersByUserId", () => {
      it("should retrieve followers for an existing user", async () => {
        vi.mocked(userRepository.getUserById).mockResolvedValue({
          id: "user-123",
          username: "user123",
          email: "user123@example.com",
        });

        const followers = [
          { followerId: "follower-1", followingId: "user-123" },
          { followerId: "follower-2", followingId: "user-123" },
        ];

        vi.mocked(followRepository.getFolowersByUserId).mockResolvedValue(
          followers as any,
        );

        await expect(
          followService.getFollowersByUserId("user-123"),
        ).resolves.toEqual(followers);
      });

      it("should throw NotFoundError if the target user doesn't exist", async () => {
        vi.mocked(userRepository.getUserById).mockResolvedValue(null);

        await expect(
          followService.getFollowersByUserId("user-123"),
        ).rejects.toThrow("User not found");

        expect(followRepository.getFolowersByUserId).not.toHaveBeenCalled();
      });

      it("should return an empty array if the user has no followers", async () => {
        vi.mocked(userRepository.getUserById).mockResolvedValue({
          id: "user-123",
          username: "user123",
          email: "user123@example.com",
        });

        vi.mocked(followRepository.getFolowersByUserId).mockResolvedValue([]);

        await expect(
          followService.getFollowersByUserId("user-123"),
        ).resolves.toEqual([]);
      });

      it("should propagate the error if retrieving followers fails", async () => {
        vi.mocked(userRepository.getUserById).mockResolvedValue({
          id: "user-123",
          username: "user123",
          email: "user123@example.com",
        });

        vi.mocked(followRepository.getFolowersByUserId).mockRejectedValue(
          new Error("Database error"),
        );

        await expect(
          followService.getFollowersByUserId("user-123"),
        ).rejects.toThrow("Database error");
      });
    });
  });
  // Get Following Data Test Cases
  describe("getFollowingByUserId", () => {
    it("should throw NotFoundError if the user doesn't exist", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(null);

      await expect(
        followService.getFollowingByUserId("user-123"),
      ).rejects.toThrow("User not found");

      expect(followRepository.getFollowingByUserId).not.toHaveBeenCalled();
    });
    it("should retrieve the users being followed", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      const following = [
        { followerId: "user-123", followingId: "following-1" },
        { followerId: "user-123", followingId: "following-2" },
      ];

      vi.mocked(followRepository.getFollowingByUserId).mockResolvedValue(
        following as any,
      );

      await expect(
        followService.getFollowingByUserId("user-123"),
      ).resolves.toEqual(following);
    });

    it("should return an empty array if the user follows nobody", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.getFollowingByUserId).mockResolvedValue([]);

      await expect(
        followService.getFollowingByUserId("user-123"),
      ).resolves.toEqual([]);
    });

    it("should propagate the error if retrieving following fails", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "user123",
        email: "user123@example.com",
      });

      vi.mocked(followRepository.getFollowingByUserId).mockRejectedValue(
        new Error("Database error"),
      );

      await expect(
        followService.getFollowingByUserId("user-123"),
      ).rejects.toThrow("Database error");
    });
  });
});
