import {Router} from "express";
import { queryAIController } from "../controllers/ai.controllers.js";
import {authenticate} from "../middleware/authenticate.js";
import {validate} from "../middleware/validate.js";
import {aiQuerySchema} from "../validators/ai.validators.js";

export const aiRouter = Router();

aiRouter.post(
  "/query",
  authenticate,
  validate(aiQuerySchema),
  queryAIController
);