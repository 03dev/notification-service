import { Request, Response } from "express";
import { LikeParamsInput, UnLikeParamsInput } from "./like.validator";
import { PostIdParams } from "../post/post.validator";
import { likeService } from "./like.service";

export const createLike = async (req: Request<PostIdParams>, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    await likeService.likePost(id, userId);

    res.status(200).json({
        message: "Post like successfully"
    });
}

export const unlikePost = async (req: Request<PostIdParams>, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    await likeService.unlikePost(id, userId);

    res.status(200).json({
        message: "Unlike post successfully"
    });
}

export const getLikeByPost = async (req: Request<PostIdParams>, res: Response) => {
    const { id } = req.params;

    const likes = await likeService.getLikeByPost(id);

    res.status(200).json({
        data: { likes },
        message: "Like fetched successfully"
    });
}