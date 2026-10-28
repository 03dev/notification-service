import { followRepository } from "./follow.repository";
import { userRepository } from "../user/user.repository";
import { BadRequestError } from "../../errors/BadRequestError";
import { NotFoundError } from "../../errors/NotFoundError";
import { notificationService } from "../notification/notification.service";

class FollowService {
    async followUser(followingId: string, userId: string) {
        const user = await userRepository.getUserById(followingId);

        if(!user) {
            throw new NotFoundError("User not found");
        }

        const isAlreadyFollowing = await followRepository.isAlreadyFollowing(userId, followingId);

        if(isAlreadyFollowing) {
            throw new BadRequestError("You are already following this user");
        }

        const follower = await followRepository.createFollow(userId, followingId);

        await notificationService.createNotificationIfNeeded(
            followingId,
            userId,
            "USER_FOLLOW",
            "USER",
            followingId
        )
    }

    async unfollowUser(followingId: string, userId: string) {
        const user = await userRepository.getUserById(followingId);

        if(!user) {
            throw new NotFoundError("User not found");
        }

        const isAlreadyFollowing = await followRepository.isAlreadyFollowing(userId, followingId);

        if(!isAlreadyFollowing) {
            throw new BadRequestError("You are not following this user");
        }

        await followRepository.deleteFollow(userId, followingId);

        await notificationService.createNotificationIfNeeded(
            followingId,
            userId,
            "USER_FOLLOW",
            "USER",
            followingId
        )
    }

    async getFollowers(userId: string) {
        const user = await userRepository.getUserById(userId);

        if(!user) {
            throw new NotFoundError("User not found");
        }

        return await followRepository.getFolowersByUserId(userId);
    }
}

export const followService = new FollowService();