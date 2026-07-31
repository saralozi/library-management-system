import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import type { Role } from "../generated/prisma/client";
import { env } from "../config/env.js";

export type TokenPayload = {
  userId: number;
  role: Role;
};

export const createAccessToken = (
  payload: TokenPayload
): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"]
  };

  return jwt.sign(
    payload,
    env.JWT_SECRET,
    options
  );
};

export const verifyAccessToken = (
  token: string
): TokenPayload => {
  const decoded = jwt.verify(
    token,
    env.JWT_SECRET
  );

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "number" ||
    !decoded.role
  ) {
    throw new Error("Invalid token payload.");
  }

  return {
    userId: decoded.userId,
    role: decoded.role as Role
  };
};