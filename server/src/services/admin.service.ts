import { ReadingStatus } from "../generated/prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../errors/AppError.js";

export const getAdminDashboardStatistics = async () => {
  const [
    totalUsers,
    totalBooks,
    completedBooks,
    readingBooks,
    wantToReadBooks
  ] = await Promise.all([
    prisma.user.count(),

    prisma.book.count(),

    prisma.book.count({
      where: {
        status: ReadingStatus.COMPLETED
      }
    }),

    prisma.book.count({
      where: {
        status: ReadingStatus.READING
      }
    }),

    prisma.book.count({
      where: {
        status: ReadingStatus.WANT_TO_READ
      }
    })
  ]);

  return {
    users: {
      total: totalUsers
    },

    books: {
      total: totalBooks,
      completed: completedBooks,
      reading: readingBooks,
      wantToRead: wantToReadBooks
    }
  };
};

export const getAllUsers = async () => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,

      _count: {
        select: {
          books: true
        }
      }
    },

    orderBy: {
      createdAt: "desc"
    }
  });

  return users;
};

export const getUserWithBooks = async (
  userId: number
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },

    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,

      books: {
        orderBy: {
          createdAt: "desc"
        }
      }
    }
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  return user;
};

export const deleteUserByAdmin = async (
  userId: number,
  adminId: number
) => {
  if (userId === adminId) {
    throw new AppError(
      "You cannot delete your own administrator account.",
      400,
      "CANNOT_DELETE_SELF"
    );
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },

    select: {
      id: true
    }
  });

  if (!user) {
    throw new AppError(
      "User not found.",
      404,
      "USER_NOT_FOUND"
    );
  }

  await prisma.$transaction([
    prisma.book.deleteMany({
      where: {
        userId
      }
    }),

    prisma.user.delete({
      where: {
        id: userId
      }
    })
  ]);
};

export const getAllBooksWithOwners = async () => {
  const books = await prisma.book.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      }
    },

    orderBy: {
      createdAt: "desc"
    }
  });

  return books;
};

type AdminUpdateBookInput = {
  title?: string;
  author?: string;
  genre?: string;
  status?: ReadingStatus;
  price?: number;
  pageCount?: number;
  rating?: number;
};

export const updateAnyBookByAdmin = async (
  bookId: number,
  data: AdminUpdateBookInput
) => {
  const existingBook =
    await prisma.book.findUnique({
      where: {
        id: bookId
      }
    });

  if (!existingBook) {
    throw new AppError(
      "Book not found.",
      404,
      "BOOK_NOT_FOUND"
    );
  }

  const updatedBook =
    await prisma.book.update({
      where: {
        id: bookId
      },

      data
    });

  return updatedBook;
};

export const deleteAnyBookByAdmin = async (
  bookId: number
) => {
  const existingBook =
    await prisma.book.findUnique({
      where: {
        id: bookId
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