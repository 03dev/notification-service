import { z } from "zod";

export const registerValidator = z.object({
    email: z.string().email({ message: "Invalid email address"}),
    password: z.string().min(3, { message: "Password must be at least 8 characters long"}),
    username: z.string().min(3, {message: "Username must be at least 3 characters long"}),
}).strict();

export const loginValidator = z.object({
    email: z.string().email({ message: "Invalid email address"}),
    password: z.string().min(3, { message: "Password must be at least 8 characters long"}),
}).strict();

export type RegisterSchemaInput = z.infer<typeof registerValidator>;
export type LoginSchemaInput = z.infer<typeof loginValidator>;