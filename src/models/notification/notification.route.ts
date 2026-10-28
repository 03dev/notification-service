import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { getAllNotifications, markAsRead, markAllAsRead, deleteNotification } from "./notification.controller";
import { validate } from "../../middlewares/validate.middleware";
import { notificationParamsSchema } from "./notification.validator";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/", authenticate, asyncHandler(getAllNotifications));
router.post("/", authenticate, asyncHandler(markAllAsRead));
router.get("/:id", authenticate, validate({ params: notificationParamsSchema }), asyncHandler(markAsRead));
router.delete("/:id", authenticate, validate({ params: notificationParamsSchema }), asyncHandler(deleteNotification));

export default router;