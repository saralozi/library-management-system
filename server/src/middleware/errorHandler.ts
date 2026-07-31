import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";
import { env } from "../config/env.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      }
    });

    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "The submitted data is invalid.",
        details: error.flatten()
      }
    });

    return;
  }

  console.error(error);

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred.",
      ...(env.NODE_ENV === "development" && {
        details:
          error instanceof Error
            ? error.message
            : error
      })
    }
  });
};


// Instead of handling errors differently in every route, all errors pass through this file.

// It returns consistent JSON such as:

// {
//   "success": false,
//   "error": {
//     "code": "BOOK_NOT_FOUND",
//     "message": "Book not found."
//   }
// }