import { Request, Response } from "express";
import { postService } from "./post.service";
import { CreatePostInput, PostIdParams } from "./post.validator";

export const createPost = async (req: Request<{}, unknown, CreatePostInput>, res: Response) => {
    const userId = req.user!.id;
    const post = await postService.createPost(req.body, userId);

    res.status(201).json({
        data: { post },
        message: "Post created successfully"
    });
}

export const getAllPosts = async (req: Request, res: Response) => {
    const allPosts = await postService.getAllPosts();

    res.status(200).json({
        data: { allPosts },
        message: "Post fetched successfully"
    });
}

export const getPostById = async (req: Request<PostIdParams>, res: Response) => {
    const { id } = req.params;

    const post = await postService.getPostById(id);

    res.status(200).json({
        data: { post },
        message: "Post fetched successfully"
    });
}

