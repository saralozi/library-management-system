import type { RequestHandler } from "express";
import { prisma } from "../config/prisma.js";
import { AppError } from "../errors/AppError.js";
import { verifyAccessToken } from "../utils/jwt.js";

export const authenticate: RequestHandler = async (
  req,
  _res,
  next
) => {
  try {
    const authorizationHeader = req.headers.authorization;

    if (
      !authorizationHeader ||
      !authorizationHeader.startsWith("Bearer ")
    ) {
      throw new AppError(
        "Authentication is required.",
        401,
        "AUTHENTICATION_REQUIRED"
      );
    }

    const token = authorizationHeader.split(" ")[1];

    if (!token) {
      throw new AppError(
        "Authentication token is missing.",
        401,
        "TOKEN_MISSING"
      );
    }

    const payload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: {
        id: payload.userId
      },
      select: {
        id: true,
        role: true,
      }
    });

    if (!user) {
      throw new AppError(
        "The user associated with this token no longer exists.",
        401,
        "USER_NOT_FOUND"
      );
    }


    req.user = {
      id: user.id,
      role: user.role
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(
      new AppError(
        "The authentication token is invalid or expired.",
        401,
        "INVALID_TOKEN"
      )
    );
  }
};