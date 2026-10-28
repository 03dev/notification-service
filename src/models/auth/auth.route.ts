import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { validateRoute } from "../../utils/validateRoute";
import { loginValidator, registerValidator } from "../../validator/auth.validator";
import { registerUser, loginUser } from "./auth.controller";
import { validate } from "../../middlewares/validate.middleware";

const router = Router();

// router.post("/register", validateRoute({ body: registerValidator }, registerUser));
router.post("/register", validate({ body: registerValidator }), asyncHandler(registerUser));
router.post("/login", validate({ body: loginValidator }), asyncHandler(loginUser))

export default router;