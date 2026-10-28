import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { validate } from "../../middlewares/validate.middleware";
import { followParamsSchema } from "./follow.validator"; 
import { followUser, unFollowUser, getFollowers } from "./follow.controller";
import { authenticate } from "../../middlewares/auth.middleware";
const router = Router();

router.post("/:id/follow", authenticate, validate({ params: followParamsSchema }), asyncHandler(followUser));
router.delete("/:id/follow", authenticate, validate({ params: followParamsSchema }), asyncHandler(unFollowUser));
router.get("/:id", authenticate, validate({ params: followParamsSchema }), asyncHandler(getFollowers));

export default router;