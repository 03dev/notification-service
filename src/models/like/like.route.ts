import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { createLike, unlikePost, getLikeByPost } from "./like.controller";
import { likeParamsSchema ,unLikeParamsSchema } from "./like.validator";
import { validate } from "../../middlewares/validate.middleware";
import { postIdParamsSchema } from "../post/post.validator";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/:id/likes", authenticate, validate({ params: likeParamsSchema }), asyncHandler(createLike));
router.delete("/:id/likes", authenticate, validate({ params: unLikeParamsSchema }), asyncHandler(unlikePost));
router.get("/:id/likes", authenticate, validate({ params: postIdParamsSchema }), asyncHandler(getLikeByPost));

export default router;