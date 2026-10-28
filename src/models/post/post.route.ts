import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { authenticate } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createPost, getAllPosts, getPostById } from "./post.controller";
import { createPostSchema, postIdParamsSchema } from "./post.validator";
const router = Router();

router.post("/", authenticate, validate({ body: createPostSchema} ), asyncHandler(createPost));
router.get("/", authenticate, asyncHandler(getAllPosts));
router.get("/:id", authenticate, validate({params: postIdParamsSchema}), asyncHandler(getPostById));

export default router;