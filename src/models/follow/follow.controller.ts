import { Request, Response } from "express";
import { followService } from "./follow.service";
import { FollowIdParams } from "./follow.validator";

export const followUser = async (req: Request<FollowIdParams>, res: Response) => {
    const userId = req.user!.id;
    const { followingId }= req.params;

    await followService.followUser(followingId, userId);

    res.status(200).json({
        message: "Successfully follow"
    });
}

export const unFollowUser = async (req: Request<FollowIdParams>, res: Response) => {
    const userId = req.user!.id;
    const { followingId } = req.params;

    await followService.unfollowUser(followingId, userId);

    res.status(200).json({
        message: "Successfully unfollow"
    });
}

export const getFollowers = async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const followers = await followService.getFollowers(userId);

    res.status(200).json({
        data: { followers },
        message: "Follower fetched successfully"
    });
}
