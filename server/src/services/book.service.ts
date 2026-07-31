import type { ReadingStatus } from "../generated/prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../errors/AppError.js";

type CreateBookInput = {
  title: string;
  author: string;
  genre: string;
  status: ReadingStatus;
  price?: number;
  pageCount?: number;
  rating?: number;
  userId: number;
};

type UpdateBookInput = {
  title?: string;
  author?: string;
  genre?: string;
  status?: ReadingStatus;
  price?: number;
  pageCount?: number;
  rating?: number;
};

type GetUserBooksInput = {
  userId: number;
  search?: string;
  genre?: string;
  status?: ReadingStatus;
  sortBy:
    | "createdAt"
    | "title"
    | "author"
    | "price"
    | "rating"
    | "pageCount";
  sortOrder: "asc" | "desc";
};

export const createBook = async ({
  title,
  author,
  genre,
  status,
  price,
  pageCount,
  rating,
  userId
}: CreateBookInput) => {
  const book = await prisma.book.create({
    data: {
      title,
      author,
      genre,
      status,
      price,
      pageCount,
      rating,
      userId
    }
  });

  return book;
};

export const getUserBooks = async ({
  userId,
  search,
  genre,
  status,
  sortBy,
  sortOrder
}: GetUserBooksInput) => {
  const books = await prisma.book.findMany({
    where: {
      userId,

      ...(search
        ? {
            OR: [
              {
                title: {
                  contains: search,
                  mode: "insensitive"
                }
              },
              {
                author: {
                  contains: search,
                  mode: "insensitive"
                }
              }
            ]
          }
        : {}),

      ...(genre
        ? {
            genre: {
              equals: genre,
              mode: "insensitive"
            }
          }
        : {}),

      ...(status
        ? {
            status
          }
        : {})
    },

    orderBy: {
      [sortBy]: sortOrder
    }
  });

  return books;
};

export const getUserBookById = async (
  bookId: number,
  userId: number
) => {
  const book = await prisma.book.findFirst({
    where: {
      id: bookId,
      userId
    }
  });

  if (!book) {
    throw new AppError(
      "Book not found.",
      404,
      "BOOK_NOT_FOUND"
    );
  }

  return book;
};

export const updateUserBook = async (
  bookId: number,
  userId: number,
  data: UpdateBookInput
) => {
  const existingBook = await prisma.book.findFirst({
    where: {
      id: bookId,
      userId
    }
  });

  if (!existingBook) {
    throw new AppError(
      "Book not found.",
      404,
      "BOOK_NOT_FOUND"
    );
  }

  const updatedBook = await prisma.book.update({
    where: {
      id: bookId
    },
    data
  });

  return updatedBook;
};


export const deleteUserBook = async (
  bookId: number,
  userId: number
) => {
  const existingBook = await prisma.book.findFirst({
    where: {
      id: bookId,
      userId
    }
  });

  if (!existingBook) {
    throw new AppError(
      "Book not found.",
      404,
      "BOOK_NOT_FOUND"
    );
  }

  await prisma.book.delete({
    where: {
      id: bookId
    }
  });
};