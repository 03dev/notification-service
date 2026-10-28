import { z } from "zod";

export const createNotificationSchema = z.object({
    notificationId: z.string().uuid({
        message: "Invalid notification ID"
    })
});

export const notificationParamsSchema = z.object({
    id: z.string().uuid({ message: "Invalid ID"})
});

export type NotificationSchemaInput = z.infer<typeof createNotificationSchema>;
export type NotificationIdParams = z.infer<typeof notificationParamsSchema>;