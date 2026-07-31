import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../errors/AppError.js";

type RequestTarget = "body" | "params" | "query";

export const validate = (
  schema: ZodType,
  target: RequestTarget = "body"
): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      next(
        new AppError(
          "The submitted data is invalid.",
          400,
          "VALIDATION_ERROR",
          result.error.flatten()
        )
      );

      return;
    }

    if (target === "body") {
      req.body = result.data;
    } else if (target === "params") {
      Object.assign(req.params, result.data);
    } else {
      Object.assign(req.query, result.data);
    }

    next();
  };
};


// This middleware lets us validate:

// request body
// route parameters
// query parameters

// Example later:

// router.post(
//   "/register",
//   validate(registerSchema),
//   registerUser
// );