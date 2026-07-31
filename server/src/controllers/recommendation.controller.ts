import type { RequestHandler } from "express";
import { getRecommendations
  
 } from "../services/recommendation.service";
export const getRecommendationsController: RequestHandler =
  async (
    req,
    res,
    next
  ) => {
    try {
      const recommendations =
        await getRecommendations(
          req.user!.id
        );

      res.status(200).json({
        success: true,
        data: {
          recommendations
        }
      });
    } catch (error) {
      next(error);
    }
  };