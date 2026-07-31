import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError.js";
import {
  createBook,
  deleteUserBook,
  getUserBookById,
  getUserBooks,
  updateUserBook
} from "../services/book.service.js";

export const createBookController: RequestHandler = async (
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
      title,
      author,
      genre,
      status,
      price,
      pageCount,
      rating
    } = req.body;

    const book = await createBook({
      title,
      author,
      genre,
      status,
      price,
      pageCount,
      rating,
      userId: req.user.id
    });

    res.status(201).json({
      success: true,
      data: {
        book
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getBooksController: RequestHandler = async (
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
      search,
      genre,
      status,
      sortBy,
      sortOrder
    } = req.query;

    const books = await getUserBooks({
      userId: req.user.id,
      search: search as string | undefined,
      genre: genre as string | undefined,
      status: status as
        | "WANT_TO_READ"
        | "READING"
        | "COMPLETED"
        | undefined,
      sortBy: sortBy as
        | "createdAt"
        | "title"
        | "author"
        | "price"
        | "rating"
        | "pageCount",
      sortOrder: sortOrder as "asc" | "desc"
    });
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

export const getBookController: RequestHandler = async (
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

    const bookId = Number(req.params.id);

    const book = await getUserBookById(
      bookId,
      req.user.id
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

export const updateBookController: RequestHandler = async (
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

    const bookId = Number(req.params.id);

    const updatedBook = await updateUserBook(
      bookId,
      req.user.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data: {
        book: updatedBook
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBookController: RequestHandler = async (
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

    const bookId = Number(req.params.id);

    await deleteUserBook(
      bookId,
      req.user.id
    );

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