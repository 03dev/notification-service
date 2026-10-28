import { z } from "zod";

export const likeParamsSchema = z.object({
    id: z.string().uuid({ message: "Invalid post ID" })
});

export const unLikeParamsSchema = z.object({
    id: z.string().uuid({ message: "Invalid post ID" })
});

export type LikeParamsInput = z.infer<typeof likeParamsSchema>;
export type UnLikeParamsInput = z.infer<typeof unLikeParamsSchema>;