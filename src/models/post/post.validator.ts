import { z } from "zod";

const contentField = z
    .string()
    .max(500, { message: "Content cannot exceed 500 characters" });

export const createPostSchema = z.discriminatedUnion("postType", [
    z.object({
        postType: z.literal("TEXT"),
        content: contentField.min(1, { message: "Content cannot be empty" }),
    }).strict(),

    z.object({
        postType: z.literal("IMAGE"),
        imageUrl: z.string().url({ message: "Invalid image URL" }),
        content: contentField.optional(),
    }).strict(),

    z.object({
        postType: z.literal("VIDEO"),
        videoUrl: z.string().url({ message: "Invalid video URL" }),
        content: contentField.optional(),
    }).strict(),
]);

export const postIdParamsSchema = z.object({
    id: z.string().uuid({ message: "Invalid ID" }),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type PostIdParams = z.infer<typeof postIdParamsSchema>;