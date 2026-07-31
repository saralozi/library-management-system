import type { RequestHandler } from "express";
import { processAIQuery } from "../services/ai.service.js";

export const queryAIController: RequestHandler =
  async (
    request,
    response,
    next
  ) => {
    try {
      if (!request.user) {
        response.status(401).json({
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message:
              "Authentication is required."
          }
        });
        return;
      }

      const { question } = request.body as { question: string; };

      const result = await processAIQuery(
        {
          userId: request.user.id,
          role: request.user.role
        },
        question
      );

      response.status(200).json({
        success: true,
        data: {
          result
        }
      });
    } catch (error) {
      next(error);
    }
  };