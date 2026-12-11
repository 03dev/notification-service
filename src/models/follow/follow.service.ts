import { followRepository } from "./follow.repository";
import { userRepository } from "../user/user.repository";
import { BadRequestError } from "../../errors/BadRequestError";
import { NotFoundError } from "../../errors/NotFoundError";
import { notificationService } from "../notification/notification.service";
import { ConflictError } from "../../errors/ConflictError";

class FollowService {
  async followUser(followingId: string, userId: string) {
    const user = await userRepository.getUserById(followingId);

    if (!user) {
      throw new NotFoundError("User not found");
    }

    if (userId === followingId) {
      throw new BadRequestError("User can not follow themself");
    }

    const isAlreadyFollowing = await followRepository.isAlreadyFollowing(
      userId,
      followingId,
    );

    if (isAlreadyFollowing) {
      throw new BadRequestError("User is already following");
    }

    await followRepository.createFollow(userId, followingId);

    await notificationService.createNotificationIfNeeded(
      followingId,
      userId,
      "USER_FOLLOW",
      "USER",
      followingId,
    );
  }

  async unfollowUser(followingId: string, userId: string) {
    const user = await userRepository.getUserById(followingId);

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const isAlreadyFollowing = await followRepository.isAlreadyFollowing(
      userId,
      followingId,
    );

    if (!isAlreadyFollowing) {
      throw new BadRequestError("You are not following this user");
    }

    const result = await followRepository.deleteFollow(userId, followingId);

    if (result.count === 0) {
      throw new BadRequestError("Failed to unfollow user");
    }

    return result;
  }

  async getFollowersByUserId(userId: string) {
    const user = await userRepository.getUserById(userId);

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return await followRepository.getFolowersByUserId(userId);
  }

  async getFollowingByUserId(userId: string) {
    const user = await userRepository.getUserById(userId);

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return await followRepository.getFollowingByUserId(userId);
  }
}

export const followService = new FollowService();
