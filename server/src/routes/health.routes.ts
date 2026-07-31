import { Router } from "express";
import { prisma } from "../config/prisma.js";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      data: {
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});



// When we open:

// http://localhost:5000/api/health

// Express runs a very small PostgreSQL query:

// SELECT 1;

// If PostgreSQL responds, the API returns:

// {
//   "success": true,
//   "data": {
//     "status": "ok",
//     "database": "connected"
//   }
// }