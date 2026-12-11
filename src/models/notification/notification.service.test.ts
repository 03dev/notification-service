import { describe, it, expect, vi, beforeEach } from "vitest";
import { notificationRepository } from "./notification.repository";
import { notificationService } from "./notification.service";
import { userRepository } from "../user/user.repository";
import { PostType } from "../../generated/prisma/enums";
import { postRepository } from "../post/post.repository";
import { EventType, TargetType } from "../../generated/prisma/enums";
import { commentRepository } from "../comment/comment.repository";

vi.mock("./notification.repository", () => ({
  notificationRepository: {
    createNotification: vi.fn(),
    getNotificationById: vi.fn(),
    getNotifications: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    deleteNotification: vi.fn(),
  },
}));

vi.mock("../user/user.repository", () => ({
  userRepository: {
    getUserById: vi.fn(),
  },
}));

vi.mock("../post/post.repository", () => ({
  postRepository: {
    getPostById: vi.fn(),
  },
}));

vi.mock("../comment/comment.repository", () => ({
  commentRepository: {
    getCommentById: vi.fn(),
  },
}));

const createdAt = new Date("2026-12-07T10:00:00Z");
const updatedAt = new Date("2026-12-07T10:00:00z");

const recipient = {
  id: "user-123",
  username: "test_user1",
  email: "test_user1@mail.com",
};

const actor = {
  id: "user-321",
  username: "test_user2",
  email: "test_user2@mail.com",
};

const mockPost = {
  id: "post-123",
  userId: "user-123",
  postType: PostType.TEXT,
  content: "test material",
  imageUrl: null,
  videoUrl: null,
  createdAt,
  updatedAt,
};

const mockNotification = {
  id: "notification-123",
  createdAt,
  eventType: EventType.POST_COMMENT,
  targetType: TargetType.POST,
  targetId: "post-123",
  recipientId: "user-123",
  actorId: "user-321",
  read: false,
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("NotificationService", () => {
  describe("createNotification", () => {
    it("successfully created a notification", async () => {
      vi.mocked(userRepository.getUserById)
        .mockResolvedValueOnce(recipient)
        .mockResolvedValueOnce(actor);

      vi.mocked(postRepository.getPostById).mockResolvedValue(mockPost);

      vi.mocked(notificationRepository.createNotification).mockResolvedValue(
        mockNotification,
      );
      await expect(
        notificationService.createNotification({
          recipientId: "user-123",
          actorId: "user-321",
          eventType: "POST_COMMENT",
          targetType: "POST",
          targetId: "post-123",
        }),
      ).resolves.toEqual(mockNotification);

      expect(notificationRepository.createNotification).toHaveBeenCalledWith({
        recipientId: "user-123",
        actorId: "user-321",
        eventType: "POST_COMMENT",
        targetType: "POST",
        targetId: "post-123",
      });
    });
    it("should throw NotFoundError if recipient not exist", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValueOnce(null);

      await expect(
        notificationService.createNotification({
          recipientId: "user-123",
          actorId: "user-321",
          eventType: "POST_COMMENT",
          targetType: "POST",
          targetId: "post-123",
        }),
      ).rejects.toThrow("User not found");

      expect(notificationRepository.createNotification).not.toHaveBeenCalled();
    });
    it("should throw NotFoundError if actor not exist", async () => {
      vi.mocked(userRepository.getUserById)
        .mockResolvedValueOnce(recipient)
        .mockResolvedValueOnce(null);

      await expect(
        notificationService.createNotification({
          recipientId: "user-123",
          actorId: "user-321",
          eventType: "POST_COMMENT",
          targetType: "POST",
          targetId: "post-123",
        }),
      ).rejects.toThrow("User not found");

      expect(notificationRepository.createNotification).not.toHaveBeenCalled();
    });
    it("should create notification when actor is null", async () => {
      vi.mocked(userRepository.getUserById)
        .mockResolvedValueOnce(recipient)
        .mockResolvedValueOnce(null);

      vi.mocked(postRepository.getPostById).mockResolvedValue(mockPost);

      vi.mocked(notificationRepository.createNotification).mockResolvedValue({
        id: "notification-123",
        createdAt,
        eventType: EventType.POST_COMMENT,
        targetType: TargetType.POST,
        targetId: "post-123",
        recipientId: "user-123",
        actorId: null,
        read: false,
      });

      await expect(
        notificationService.createNotification({
          recipientId: "user-123",
          actorId: null,
          eventType: "POST_COMMENT",
          targetType: "POST",
          targetId: "post-123",
        }),
      ).resolves.toEqual({
        id: "notification-123",
        createdAt,
        eventType: EventType.POST_COMMENT,
        targetType: TargetType.POST,
        targetId: "post-123",
        recipientId: "user-123",
        actorId: null,
        read: false,
      });

      expect(notificationRepository.createNotification).toHaveBeenCalledWith({
        recipientId: "user-123",
        actorId: null,
        eventType: "POST_COMMENT",
        targetType: "POST",
        targetId: "post-123",
      });
    });
    it("should throw BadRequestError if targetId is missing", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue({
        id: "user-123",
        username: "test_user",
        email: "test@mail.com",
      });

      await expect(
        notificationService.createNotification({
          recipientId: "user-123",
          actorId: null,
          eventType: EventType.POST_COMMENT,
          targetType: TargetType.POST,
          targetId: null,
        }),
      ).rejects.toThrow("targetType and targetId must be provided together");

      expect(notificationRepository.createNotification).not.toHaveBeenCalled();
    });
    it("should throw NotFoundError if post doesn't exist", async () => {
      const notificationLike = {
        recipientId: "user-123",
        actorId: null,
        eventType: EventType.POST_COMMENT,
        targetType: TargetType.POST,
        targetId: "post-123",
      };

      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);

      vi.mocked(postRepository.getPostById).mockResolvedValue(null);

      await expect(
        notificationService.createNotification(notificationLike),
      ).rejects.toThrow("Post not found");

      expect(postRepository.getPostById).toHaveBeenCalledWith("post-123");
      expect(notificationRepository.createNotification).not.toHaveBeenCalled();
    });
    it("should throw NotFoundError if comment doesn't exist", async () => {
      const notificationLike = {
        recipientId: "user-123",
        actorId: null,
        eventType: EventType.COMMENT_LIKE,
        targetType: TargetType.COMMENT,
        targetId: "comment-123",
      };

      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);

      vi.mocked(commentRepository.getCommentById).mockResolvedValue(null);

      await expect(
        notificationService.createNotification(notificationLike),
      ).rejects.toThrow("Comment not found");

      expect(postRepository.getPostById).not.toHaveBeenCalled();
      expect(notificationRepository.createNotification).not.toHaveBeenCalled();
    });
  });
  describe("getAllNotifications", () => {
    it("should successfully retrieves all notifications", async () => {
      const notificationLike = [mockNotification, mockNotification];
      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);
      vi.mocked(notificationRepository.getNotifications).mockResolvedValue(
        notificationLike,
      );

      await expect(
        notificationService.getAllNotifications("user-123"),
      ).resolves.toEqual(notificationLike);

      expect(notificationRepository.getNotifications).toHaveBeenCalledWith(
        "user-123",
      );
    });
    it("should return an empty array if notification is present", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);

      vi.mocked(notificationRepository.getNotifications).mockResolvedValue([]);

      await expect(
        notificationService.getAllNotifications("user-123"),
      ).resolves.toEqual([]);

      expect(notificationRepository.getNotifications).toHaveBeenCalledWith(
        "user-123",
      );
    });
    it("should throw not NotFoundError is user not found", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(null);

      await expect(
        notificationService.getAllNotifications("user-123"),
      ).rejects.toThrow("User not found");

      expect(notificationRepository.getNotifications).not.toHaveBeenCalled();
    });
  });
  describe("marksAsRead", () => {
    it("should successfully mark a notificaiton as read", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);

      vi.mocked(notificationRepository.getNotificationById).mockResolvedValue(
        mockNotification,
      );

      vi.mocked(notificationRepository.markAsRead).mockResolvedValue({
        count: 1,
      });

      await expect(
        notificationService.markAsRead("notification-123", "user-123"),
      ).resolves.toBeUndefined();

      expect(notificationRepository.markAsRead).toHaveBeenCalledWith(
        "notification-123",
        "user-123",
      );
    });
    it("should throw NotFoundError if user not found", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(null);

      await expect(
        notificationService.markAsRead("notification-123", "user-123"),
      ).rejects.toThrow("User not found");

      expect(notificationRepository.markAsRead).not.toHaveBeenCalled();
    });
    it("should throw NotFoundError if notification doesn't exist or doesn't belong to user", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);

      vi.mocked(notificationRepository.getNotificationById).mockResolvedValue(
        null,
      );

      await expect(
        notificationService.markAsRead("notificatrion-123", "user-123"),
      ).rejects.toThrow("Notification not found");

      expect(notificationRepository.markAsRead).not.toHaveBeenCalled();
    });
  });
  describe("markAllAsRead", () => {
    it("should successfully mark all notifications as read", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);

      vi.mocked(notificationRepository.markAllAsRead).mockResolvedValue({
        count: 3,
      });

      await expect(
        notificationService.markAllAsRead("user-123"),
      ).resolves.toEqual({ count: 3 });

      expect(userRepository.getUserById).toHaveBeenCalledWith("user-123");

      expect(notificationRepository.markAllAsRead).toHaveBeenCalledWith(
        "user-123",
      );
    });
    it("should throw NotFoundError if not user found", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(null);

      await expect(
        notificationService.markAllAsRead("user-123"),
      ).rejects.toThrow("User not found");

      expect(notificationRepository.markAllAsRead).not.toHaveBeenCalled();
    });
  });
  describe("deleteNotification", () => {
    it("should successfully deleted the notification", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);

      vi.mocked(notificationRepository.getNotificationById).mockResolvedValue(
        mockNotification,
      );

      vi.mocked(notificationRepository.deleteNotification).mockResolvedValue({
        count: 1,
      });

      await expect(
        notificationService.deleteNotification("notification-123", "user-123"),
      ).resolves.toBeUndefined();

      expect(notificationRepository.deleteNotification).toHaveBeenCalledWith(
        "notification-123",
        "user-123",
      );
    });
    it("should throw NotFoundError if user not found", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(null);

      await expect(
        notificationService.deleteNotification("notification-123", "user-123"),
      ).rejects.toThrow("User not found");

      expect(notificationRepository.deleteNotification).not.toHaveBeenCalled();
    });
    it("should throw NotFoundError if notification doesn't exist or doesn't belong to user", async () => {
      vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);

      vi.mocked(notificationRepository.getNotificationById).mockResolvedValue(
        null,
      );

      await expect(
        notificationService.deleteNotification("notification-123", "user-123"),
      ).rejects.toThrow("Notification not found");

      expect(notificationRepository.deleteNotification).not.toHaveBeenCalled();
    });
  });
  describe("createNotificaionIfNeeded", () => {
    describe("createNotificationIfNeeded", () => {
      it("should create a notification if recipient and actor are different", async () => {
        vi.mocked(userRepository.getUserById).mockResolvedValue(recipient);
        vi.mocked(postRepository.getPostById).mockResolvedValue(mockPost);

        vi.mocked(notificationRepository.createNotification).mockResolvedValue(
          mockNotification,
        );

        await expect(
          notificationService.createNotificationIfNeeded(
            "user-123",
            "user-321",
            EventType.POST_LIKE,
            TargetType.POST,
            "post-123",
          ),
        ).resolves.toEqual(mockNotification);

        expect(notificationRepository.createNotification).toHaveBeenCalledWith({
          recipientId: "user-123",
          actorId: "user-321",
          eventType: EventType.POST_LIKE,
          targetType: TargetType.POST,
          targetId: "post-123",
        });
      });

      it("should not create a notification if recipient and actor are the same", async () => {
        await expect(
          notificationService.createNotificationIfNeeded(
            "user-123",
            "user-123",
            EventType.POST_LIKE,
            TargetType.POST,
            "post-123",
          ),
        ).resolves.toBeUndefined();

        expect(
          notificationRepository.createNotification,
        ).not.toHaveBeenCalled();
        expect(userRepository.getUserById).not.toHaveBeenCalled();
      });
    });
  });
});
