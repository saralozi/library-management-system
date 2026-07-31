import { Router } from "express";
import {
  loginController,
  meController,
  registerController,
  updateReadingGoalController,
  changePasswordController

} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import {
  loginSchema,
  registerSchema,
  changePasswordSchema
} from "../validators/auth.validators.js";

export const authRouter = Router();

authRouter.post(
  "/register",
  validate(registerSchema),
  registerController
);

authRouter.post(
  "/login",
  validate(loginSchema),
  loginController
);

authRouter.get(
  "/me",
  authenticate,
  meController
);

authRouter.patch(
  "/me/reading-goal",
  authenticate,
  updateReadingGoalController
);

authRouter.patch(
  "/me/password",
  authenticate,
  validate(changePasswordSchema),
  changePasswordController
);