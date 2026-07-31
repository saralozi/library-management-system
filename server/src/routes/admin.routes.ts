import { Router } from "express";
import {
  deleteAnyBookController,
  deleteUserController,
  getAdminDashboardController,
  getAllBooksController,
  getAllUsersController,
  getUserWithBooksController,
  updateAnyBookController,
  getAdminInsightsController,
  getAdminUserInsightsController,
} from "../controllers/admin.controller.js";

import { authenticate } from "../middleware/authenticate.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { userIdParamSchema } from "../validators/admin.validators.js";
import { validate } from "../middleware/validate.js";
import {
  bookIdParamSchema,
  updateBookSchema
} from "../validators/book.validators.js";

export const adminRouter = Router();

adminRouter.get(
  "/dashboard",
  authenticate,
  requireAdmin,
  getAdminDashboardController
);

adminRouter.get(
  "/users",
  authenticate,
  requireAdmin,
  getAllUsersController
)

adminRouter.get(
  "/users/:id",
  authenticate,
  requireAdmin,
  validate(userIdParamSchema, "params"),
  getUserWithBooksController
)

adminRouter.delete(
  "/users/:id",
  authenticate,
  requireAdmin,
  validate(userIdParamSchema, "params"),
  deleteUserController
)

adminRouter.get(
  "/books",
  authenticate,
  requireAdmin,
  getAllBooksController
)

adminRouter.patch(
  "/books/:id",
  authenticate,
  requireAdmin,
  validate(bookIdParamSchema, "params"),
  validate(updateBookSchema),
  updateAnyBookController
);

adminRouter.delete(
  "/books/:id",
  authenticate,
  requireAdmin,
  validate(bookIdParamSchema, "params"),
  deleteAnyBookController
);

adminRouter.get(
  "/insights",
  authenticate,
  requireAdmin,
  getAdminInsightsController
);

adminRouter.get(
  "/insights/users/:id",
  authenticate,
  requireAdmin,
  getAdminUserInsightsController
);

