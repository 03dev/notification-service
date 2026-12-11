import { prisma } from "../../config/prisma";
import { EventType, TargetType } from "../../generated/prisma/client";

type CreateNotificationInput = {
    recipientId: string;
    actorId: string | null;
    eventType: EventType;
    targetType: TargetType | null;
    targetId: string | null;
};

class NotificationRepository {
    createNotification = async (
        notificationData: CreateNotificationInput
    ) => {
        return prisma.notification.create({
            data: {
                ...notificationData,
            },
        });
    };

    getNotificationById = async (id: string, userId: string) => {
        return prisma.notification.findFirst({
            where: {
                id,
                recipientId: userId
            }
        });
    }

    getNotifications = async (userId: string) => {
        return prisma.notification.findMany({
            where: {
                recipientId: userId
            },
            orderBy: {
                createdAt: "desc"
            }
        });
    };

    markAsRead = async (notificationId: string, userId: string) => {
        return await prisma.notification.updateMany({
            where: {
                id: notificationId,
                recipientId: userId
            },
            data: {
                read: true
            }
        });
    };

    markAllAsRead = async (userId: string) => {
        return await prisma.notification.updateMany({
            where: {
                recipientId: userId
            },
            data: {
                read: true
            }
        });
    };

    deleteNotification = async (notificationId: string, userId: string) => {
        return await prisma.notification.deleteMany({
            where: {
                id: notificationId,
                recipientId: userId
            }
        })
    }
}

export const notificationRepository = new NotificationRepository();