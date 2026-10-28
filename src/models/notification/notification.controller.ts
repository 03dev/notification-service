import { Request, Response } from "express";
import { notificationService } from "./notification.service";
import { NotificationIdParams } from "./notification.validator";

export const getAllNotifications = async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const notifications = await notificationService.getAllNotifications(userId);

    res.status(200).json({
        data: { notifications },
        message: "Notifications fetched successfully"
    });
}

export const markAsRead = async (req: Request<NotificationIdParams>, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    await notificationService.markAsRead(id, userId);

    res.status(200).json({
        message: "Notification mark as read"
    });
}

export const markAllAsRead = async (req: Request, res: Response) => {
    const userId = req.user!.id;

    await notificationService.markAllAsRead(userId);

    res.status(200).json({
        message: "Notifications mark as read"
    });
}

export const deleteNotification = async (req: Request<NotificationIdParams>, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;

    await notificationService.deleteNotification(id, userId);

    res.status(200).json({
        message: "Notification deleted successfully"
    });
}