import { z } from "zod";

export const followParamsSchema = z.object({
    followingId: z.string().uuid({
        message: "Invalid user ID"
    })
});

export type FollowIdParams = z.infer<typeof followParamsSchema>;