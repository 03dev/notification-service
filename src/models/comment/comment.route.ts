import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { createCommentSchema, commentIdParamsSchema } from "./comment.validator";
import { postIdParamsSchema } from "../post/post.validator";
import { asyncHandler } from "../../utils/asyncHandler";
import { createComment, deleteComment, getCommentByPostId } from "./comment.controller";
import { authenticate } from "../../middlewares/auth.middleware";
const router = Router();

router.post("/:id", authenticate, validate({ body: createCommentSchema, params: postIdParamsSchema }), asyncHandler(createComment));
router.delete("/:id", authenticate, validate({ params: commentIdParamsSchema}), asyncHandler(deleteComment));
router.get("/:id", authenticate, validate({ params: postIdParamsSchema }), asyncHandler(getCommentByPostId));

export default router;