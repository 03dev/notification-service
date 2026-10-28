import { z } from "zod";

export const createCommentSchema = z.object({
    content: z.string().min(1, { message: "Content cannot be empty" }).max(500, { message: "Content cannot exceed 500 characters" })
});

export const commentIdParamsSchema = z.object({
    id: z.string().uuid({ message: "Invalid Id" })
});

export type CreateCommnetInput = z.infer<typeof createCommentSchema>;
export type CommentIdParams = z.infer<typeof commentIdParamsSchema>;