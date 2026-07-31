import type { RequestHandler } from "express";
import { Role } from "../generated/prisma/client";
import { AppError } from "../errors/AppError.js";

export const requireAdmin: RequestHandler = (
  req,
  _res,
  next
) => {
  if (!req.user) {
    next(
      new AppError(
        "Authentication is required.",
        401,
        "AUTHENTICATION_REQUIRED"
      )
    );

    return;
  }

  if (req.user.role !== Role.ADMIN) {
    next(
      new AppError(
        "Administrator access is required.",
        403,
        "ADMIN_ACCESS_REQUIRED"
      )
    );

    return;
  }

  next();
};