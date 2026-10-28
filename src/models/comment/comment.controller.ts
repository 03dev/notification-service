import { Request, Response } from "express";
import { commentService } from "./comment.service";
import { CreateCommnetInput, CommentIdParams } from "./comment.validator";
import { PostIdParams } from "../post/post.validator";

export const createComment = async (req: Request<PostIdParams, unknown, CreateCommnetInput>, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;
    const comment = await commentService.createComment(req.body, id, userId);

    res.status(201).json({
        data: { comment },
        message: "Comment created successfully"
    });
}

export const getCommentByPostId = async (req: Request<PostIdParams>, res: Response) => {
    const { id } = req.params;
    const comments = await commentService.getCommentsByPostId(id);

    res.status(200).json({
        data: { comments },
        message: "Commenst fetched successfully"
    });
}

export const deleteComment = async (req: Request<CommentIdParams>, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    await commentService.deleteComment(id, userId);

    res.status(200).json({
        message: "Comment deleted successfully"
    });
}