import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createBook: vi.fn(),
  findMany: vi.fn(),
  findFirst: vi.fn(),
  updateBook: vi.fn(),
  deleteBook: vi.fn()
}));

vi.mock(
  "../../config/prisma.js", () => ({
    prisma: {
      book: {
        create: mocks.createBook,
        findMany: mocks.findMany,
        findFirst: mocks.findFirst,
        update: mocks.updateBook,
        delete: mocks.deleteBook
      }
    }
  })
);

import {
  createBook,
  getUserBooks,
  getUserBookById,
  updateUserBook,
  deleteUserBook
} from "../../services/book.service.js";

describe("createBook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(
    "creates a book and returns it",
    async () => {
      const createdBook = {
        id: 1,
        title: "1984",
        author: "George Orwell",
        genre: "Dystopian",
        status: "COMPLETED",
        price: 12.99,
        pageCount: 328,
        rating: 5,
        userId: 10,
        createdAt:
          new Date("2026-07-26"),
        updatedAt:
          new Date("2026-07-26")
      };

      mocks.createBook.mockResolvedValue(
        createdBook
      );

      const result = await createBook({
        title: "1984",
        author: "George Orwell",
        genre: "Dystopian",
        status: "COMPLETED",
        price: 12.99,
        pageCount: 328,
        rating: 5,
        userId: 10
      });

      expect(
        mocks.createBook
      ).toHaveBeenCalledWith({
        data: {
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          price: 12.99,
          pageCount: 328,
          rating: 5,
          userId: 10
        }
      });

      expect(result).toEqual(
        createdBook
      );
    }
  );
});

describe("getUserBooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(
    "returns only books belonging to the requested user",
    async () => {
      const userBooks = [
        {
          id: 1,
          title: "1984",
          author: "George Orwell",
          genre: "Dystopian",
          status: "COMPLETED",
          userId: 10
        },
        {
          id: 2,
          title: "The Hobbit",
          author: "J. R. R. Tolkien",
          genre: "Fantasy",
          status: "READING",
          userId: 10
        }
      ];

      mocks.findMany.mockResolvedValue(
        userBooks
      );

      const result = await getUserBooks({
        userId: 10,
        sortBy: "createdAt",
        sortOrder: "desc"
      });

      expect(
        mocks.findMany
      ).toHaveBeenCalledWith({
        where: {
          userId: 10
        },
        orderBy: {
          createdAt: "desc"
        }
      });

      expect(result).toEqual(
        userBooks
      );
    }
  );

  it(
    "applies search, genre, and status filters",
    async () => {
      mocks.findMany.mockResolvedValue([]);

      await getUserBooks({
        userId: 10,
        search: "orwell",
        genre: "Dystopian",
        status: "COMPLETED",
        sortBy: "title",
        sortOrder: "asc"
      });

      expect(
        mocks.findMany
      ).toHaveBeenCalledWith({
        where: {
          userId: 10,
          OR: [
            {
              title: {
                contains: "orwell",
                mode: "insensitive"
              }
            },
            {
              author: {
                contains: "orwell",
                mode: "insensitive"
              }
            }
          ],
          genre: {
            equals: "Dystopian",
            mode: "insensitive"
          },
          status: "COMPLETED"
        },
        orderBy: {
          title: "asc"
        }
      });
    }
  );
});

describe("getUserBookById", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(
    "returns the book when it belongs to the user",
    async () => {
      const book = {
        id: 7,
        title: "1984",
        author: "George Orwell",
        genre: "Dystopian",
        status: "COMPLETED",
        userId: 10
      };

      mocks.findFirst.mockResolvedValue(book);

      const result =
        await getUserBookById(
          7,
          10
        );

      expect(
        mocks.findFirst
      ).toHaveBeenCalledWith({
        where: {
          id: 7,
          userId: 10
        }
      });

      expect(result).toEqual(book);
    }
  );

  it(
    "rejects access when the book does not belong to the user",
    async () => {
      mocks.findFirst.mockResolvedValue(
        null
      );

      await expect(
        getUserBookById(
          7,
          10
        )
      ).rejects.toThrow(
        "Book not found."
      );
    }
  );
});

describe("updateUserBook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(
    "updates a book when it belongs to the user",
    async () => {
      const existingBook = {
        id: 7,
        title: "1984",
        author: "George Orwell",
        genre: "Dystopian",
        status: "READING",
        userId: 10
      };

      const updatedBook = {
        ...existingBook,
        status: "COMPLETED",
        rating: 5
      };

      mocks.findFirst.mockResolvedValue(
        existingBook
      );

      mocks.updateBook.mockResolvedValue(
        updatedBook
      );

      const result =
        await updateUserBook(
          7,
          10,
          {
            status: "COMPLETED",
            rating: 5
          }
        );

      expect(
        mocks.findFirst
      ).toHaveBeenCalledWith({
        where: {
          id: 7,
          userId: 10
        }
      });

      expect(
        mocks.updateBook
      ).toHaveBeenCalledWith({
        where: {
          id: 7
        },
        data: {
          status: "COMPLETED",
          rating: 5
        }
      });

      expect(result).toEqual(
        updatedBook
      );
    }
  );

  it(
    "rejects updating a book that does not belong to the user",
    async () => {
      mocks.findFirst.mockResolvedValue(
        null
      );

      await expect(
        updateUserBook(
          7,
          10,
          {
            rating: 5
          }
        )
      ).rejects.toThrow(
        "Book not found."
      );

      expect(
        mocks.updateBook
      ).not.toHaveBeenCalled();
    }
  );
});

describe("deleteUserBook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(
    "deletes a book when it belongs to the user",
    async () => {
      mocks.findFirst.mockResolvedValue({
        id: 7,
        title: "1984",
        userId: 10
      });

      mocks.deleteBook.mockResolvedValue({
        id: 7
      });

      const result =
        await deleteUserBook(
          7,
          10
        );

      expect(
        mocks.findFirst
      ).toHaveBeenCalledWith({
        where: {
          id: 7,
          userId: 10
        }
      });

      expect(
        mocks.deleteBook
      ).toHaveBeenCalledWith({
        where: {
          id: 7
        }
      });

      expect(result).toBeUndefined();
    }
  );

  it(
    "rejects deleting a book that does not belong to the user",
    async () => {
      mocks.findFirst.mockResolvedValue(
        null
      );

      await expect(
        deleteUserBook(
          7,
          10
        )
      ).rejects.toThrow(
        "Book not found."
      );

      expect(
        mocks.deleteBook
      ).not.toHaveBeenCalled();
    }
  );
});