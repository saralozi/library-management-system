import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import {
  bookIdParamSchema,
  bookQuerySchema,
  createBookSchema,
  updateBookSchema
} from "../validators/book.validators.js";import {
  createBookController,
  deleteBookController,
  getBookController,
  getBooksController,
  updateBookController
} from "../controllers/book.controller.js";

export const bookRouter = Router();

bookRouter.post(
  "/",
  authenticate,
  validate(createBookSchema),
  createBookController
);

bookRouter.get(
  "/",
  authenticate,
  validate(bookQuerySchema, "query"),
  getBooksController
);

bookRouter.get(
  "/:id",
  authenticate,
  validate(bookIdParamSchema, "params"),
  getBookController
);

bookRouter.patch(
  "/:id",
  authenticate,
  validate(bookIdParamSchema, "params"),
  validate(updateBookSchema),
  updateBookController
);

bookRouter.delete(
  "/:id",
  authenticate,
  validate(bookIdParamSchema, "params"),
  deleteBookController
);