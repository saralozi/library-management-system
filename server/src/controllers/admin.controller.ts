import type { RequestHandler } from "express";
import {
  deleteAnyBookByAdmin,
  deleteUserByAdmin,
  getAdminDashboardStatistics,
  getAllBooksWithOwners,
  getAllUsers,
  getUserWithBooks,
  updateAnyBookByAdmin
} from "../services/admin.service.js";
import { AppError } from "../errors/AppError.js";
import {
  getAdminLibraryInsights,
  getAdminUserInsights
} from "../services/admin-insights.service.js";

export const getAdminDashboardController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const statistics = await getAdminDashboardStatistics();

    res.status(200).json({
      success: true,
      data: {
        statistics
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsersController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const users = await getAllUsers();

    res.status(200).json({
      success: true,
      data: {
        users
      }
    });
  } catch (error) {
    next(error);
  }
};


export const getUserWithBooksController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const userId = Number(req.params.id);

    const user = await getUserWithBooks(userId);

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

export const deleteUserController: RequestHandler = async (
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

    const userId = Number(req.params.id);

    await deleteUserByAdmin(
      userId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: {
        message: "User deleted successfully."
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBooksController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const books = await getAllBooksWithOwners();

    res.status(200).json({
      success: true,
      data: {
        books
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateAnyBookController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const bookId = Number(req.params.id);

    const book = await updateAnyBookByAdmin(
      bookId,
      req.body
    );

    res.status(200).json({
      success: true,
      data: {
        book
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAnyBookController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const bookId = Number(req.params.id);

    await deleteAnyBookByAdmin(bookId);

    res.status(200).json({
      success: true,
      data: {
        message: "Book deleted successfully."
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminInsightsController: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const insights =
      await getAdminLibraryInsights();

    res.status(200).json({
      success: true,
      data: {
        insights
      }
    });
  } catch (error) {
    next(error);
  }
};


export const getAdminUserInsightsController: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(400).json({
        success: false,
        message: "A valid user ID is required."
      });

      return;
    }

    const insights = await getAdminUserInsights(userId);

    res.status(200).json({
      success: true,
      data: {
        insights
      }
    });
  } catch (error) {
    next(error);
  }
};