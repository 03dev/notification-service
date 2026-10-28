import { notificationRepository } from "./notification.repository";
import { EventType, TargetType } from "../../generated/prisma/client";
import { userRepository } from "../user/user.repository";
import { NotFoundError } from "../../errors/NotFoundError";
import { postRepository } from "../post/post.repository";
import { BadRequestError } from "../../errors/BadRequestError";
import { commentRepository } from "../comment/comment.repository";

type CreateNotificationInput = {
  recipientId: string;
  actorId: string | null;
  eventType: EventType;
  targetType: TargetType | null;
  targetId: string | null;
};

class NotificationService {
  private async validateTarget(
    targetType: TargetType | null,
    targetId: string | null,
  ) {
    if (targetType === null && targetId === null) {
      return;
    }

    if (targetType === null || targetId === null) {
      throw new BadRequestError(
        "Targettype and targetId must be provided toegether.",
      );
    }

    switch (targetType) {
      case "POST":
        if (!(await postRepository.getPostById(targetId))) {
          throw new NotFoundError("Post not found");
        }
        break;

      case "COMMENT":
        if (!(await commentRepository.getCommentById(targetId))) {
          throw new NotFoundError("Comment not found");
        }
        break;

      case "USER":
        if (!(await userRepository.getUserById(targetId))) {
          throw new NotFoundError("User not found");
        }
        break;
    }
  }

  async createNotification(notificationData: CreateNotificationInput) {
    const recipientExists = await userRepository.getUserById(
      notificationData.recipientId,
    );

    if (!recipientExists) {
      throw new NotFoundError("User not found");
    }

    if (notificationData.actorId) {
      const actorExists = await userRepository.getUserById(
        notificationData.actorId,
      );
      if (!actorExists) {
        throw new NotFoundError("User not found");
      }
    }

    await this.validateTarget(
      notificationData.targetType,
      notificationData.targetId,
    );

    return notificationRepository.createNotification(notificationData);
  }

  async getAllNotifications(userId: string) {
    const user = await userRepository.getUserById(userId);

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    return notificationRepository.getNotifications(userId);
  }

  async markAsRead(notificationId: string, userId: string) {
    const user = await userRepository.getUserById(userId);

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    const notification = await notificationRepository.getNotificationById(
      notificationId,
      userId,
    );
    if (!notification) {
      throw new NotFoundError("Notification not found.");
    }

    const result = await notificationRepository.markAsRead(
      notificationId,
      userId,
    );

    if (result.count === 0) {
      throw new NotFoundError("Notification not found.");
    }
  }

  async markAllAsRead(userId: string) {
    const user = await userRepository.getUserById(userId);

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    await notificationRepository.markAllAsRead(userId);
  }

  async deleteNotification(notificationId: string, userId: string) {
    const user = await userRepository.getUserById(userId);

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    const notification = await notificationRepository.getNotificationById(
      notificationId,
      userId,
    );
    if (!notification) {
      throw new NotFoundError("Notification not found.");
    }

    const result = await notificationRepository.deleteNotification(
      notificationId,
      userId,
    );

    if (result.count === 0) {
      throw new NotFoundError("Notification not found");
    }
  }

  async createNotificationIfNeeded(
    recipientId: string,
    actorId: string,
    eventType: EventType,
    targetType: TargetType,
    targetId: string,
  ) {
    if (recipientId === actorId) {
      return;
    }

    return this.createNotification({
      recipientId,
      actorId,
      eventType,
      targetType,
      targetId,
    });
  }
}

export const notificationService = new NotificationService();
