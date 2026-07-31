import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError.js";
import {
  getCurrentUser,
  loginUser,
  updateReadingGoal,
  registerUser,
  changePassword
} from "../services/auth.service.js";

export const registerController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const { name, email, password } = req.body;

    const result = await registerUser({
      name,
      email,
      password
    });

    res.status(201).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const loginController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser({
      email,
      password
    });

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const meController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    if (!req.user) {
      throw new AppError(
        "Authentication is required.",
        401,
        "AUTHENTICATION_REQUIRED"
      );
    }

    const user = await getCurrentUser(req.user.id);

    res.status(200).json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateReadingGoalController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    if (!req.user) {
      throw new AppError(
        "Authentication is required.",
        401,
        "AUTHENTICATION_REQUIRED"
      );
    }

    const { readingGoal } = req.body;

    if (
      !Number.isInteger(readingGoal) ||
      readingGoal < 1 ||
      readingGoal > 500
    ) {
      throw new AppError(
        "Reading goal must be a whole number between 1 and 500.",
        400,
        "INVALID_READING_GOAL"
      );
    }

    const user = await updateReadingGoal(
      req.user.id,
      readingGoal
    );

    res.status(200).json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    next(error);
  }
};

export const changePasswordController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    if (!req.user) {
      throw new AppError(
        "Authentication is required.",
        401,
        "AUTHENTICATION_REQUIRED"
      );
    }

    const {
      currentPassword,
      newPassword
    } = req.body;

    const result = await changePassword(
      req.user.id,
      {
        currentPassword,
        newPassword
      }
    );

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};