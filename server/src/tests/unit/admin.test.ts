import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  // User methods
  countUsers: vi.fn(),
  findManyUsers: vi.fn(),
  findUniqueUser: vi.fn(),
  deleteUser: vi.fn(),

  // Book methods
  countBooks: vi.fn(),
  findManyBooks: vi.fn(),
  findUniqueBook: vi.fn(),
  updateBook: vi.fn(),
  deleteBook: vi.fn(),
  deleteManyBooks: vi.fn(),

  // Prisma transaction
  transaction: vi.fn()
}));

vi.mock(
  "../../config/prisma.js",
  () => ({
    prisma: {
      user: {
        count: mocks.countUsers,
        findMany: mocks.findManyUsers,
        findUnique: mocks.findUniqueUser,
        delete: mocks.deleteUser
      },

      book: {
        count: mocks.countBooks,
        findMany: mocks.findManyBooks,
        findUnique: mocks.findUniqueBook,
        update: mocks.updateBook,
        delete: mocks.deleteBook,
        deleteMany: mocks.deleteManyBooks
      },

      $transaction:
        mocks.transaction
    }
  })
);

import {
  deleteAnyBookByAdmin,
  deleteUserByAdmin,
  getAdminDashboardStatistics,
  getAllBooksWithOwners,
  getAllUsers,
  getUserWithBooks,
  updateAnyBookByAdmin
} from "../../services/admin.service.js";

beforeEach(() => {
  vi.resetAllMocks();
});

describe(
  "getAdminDashboardStatistics",
  () => {
    it(
      "returns user and book statistics",
      async () => {
        mocks.countUsers
          .mockResolvedValue(3);

        mocks.countBooks
          .mockResolvedValueOnce(10)
          .mockResolvedValueOnce(4)
          .mockResolvedValueOnce(3)
          .mockResolvedValueOnce(3);

        const result =
          await getAdminDashboardStatistics();

        expect(
          mocks.countUsers
        ).toHaveBeenCalledOnce();

        expect(
          mocks.countBooks
        ).toHaveBeenCalledTimes(4);

        expect(
          mocks.countBooks
        ).toHaveBeenNthCalledWith(1);

        expect(
          mocks.countBooks
        ).toHaveBeenNthCalledWith(
          2,
          {
            where: {
              status: "COMPLETED"
            }
          }
        );

        expect(
          mocks.countBooks
        ).toHaveBeenNthCalledWith(
          3,
          {
            where: {
              status: "READING"
            }
          }
        );

        expect(
          mocks.countBooks
        ).toHaveBeenNthCalledWith(
          4,
          {
            where: {
              status: "WANT_TO_READ"
            }
          }
        );

        expect(result).toEqual({
          users: {
            total: 3
          },

          books: {
            total: 10,
            completed: 4,
            reading: 3,
            wantToRead: 3
          }
        });
      }
    );
  }
);

describe("getAllUsers", () => {
  it(
    "returns all users with their book counts",
    async () => {
      const users = [
        {
          id: 1,
          name: "Sara",
          email: "sara@example.com",
          role: "USER",
          createdAt:
            new Date("2026-07-01"),
          updatedAt:
            new Date("2026-07-01"),
          _count: {
            books: 3
          }
        },
        {
          id: 2,
          name: "Anna",
          email: "anna@example.com",
          role: "USER",
          createdAt:
            new Date("2026-07-02"),
          updatedAt:
            new Date("2026-07-02"),
          _count: {
            books: 5
          }
        }
      ];

      mocks.findManyUsers
        .mockResolvedValue(users);

      const result =
        await getAllUsers();

      expect(
        mocks.findManyUsers
      ).toHaveBeenCalledWith({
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

      expect(result).toEqual(users);
    }
  );
});

describe("getUserWithBooks", () => {
  it(
    "returns a user together with their books",
    async () => {
      const user = {
        id: 1,
        name: "Sara",
        email: "sara@example.com",
        role: "USER",
        createdAt:
          new Date("2026-07-01"),
        updatedAt:
          new Date("2026-07-01"),

        books: [
          {
            id: 10,
            title: "1984",
            userId: 1
          }
        ]
      };

      mocks.findUniqueUser
        .mockResolvedValue(user);

      const result =
        await getUserWithBooks(1);

      expect(
        mocks.findUniqueUser
      ).toHaveBeenCalledWith({
        where: {
          id: 1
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

      expect(result).toEqual(user);
    }
  );

  it(
    "rejects when the user does not exist",
    async () => {
      mocks.findUniqueUser
        .mockResolvedValue(null);

      await expect(
        getUserWithBooks(999)
      ).rejects.toThrow(
        "User not found."
      );
    }
  );
});

describe(
  "getAllBooksWithOwners",
  () => {
    it(
      "returns books from all users with owner information",
      async () => {
        const books = [
          {
            id: 1,
            title: "1984",
            userId: 10,

            user: {
              id: 10,
              name: "Sara",
              email:
                "sara@example.com",
              role: "USER"
            }
          },
          {
            id: 2,
            title: "The Hobbit",
            userId: 20,

            user: {
              id: 20,
              name: "Anna",
              email:
                "anna@example.com",
              role: "USER"
            }
          }
        ];

        mocks.findManyBooks
          .mockResolvedValue(books);

        const result =
          await getAllBooksWithOwners();

        expect(
          mocks.findManyBooks
        ).toHaveBeenCalledWith({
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

        expect(result).toEqual(books);
      }
    );
  }
);

describe("deleteUserByAdmin", () => {
  it(
    "deletes a user and all of their books in a transaction",
    async () => {
      mocks.findUniqueUser
        .mockResolvedValue({
          id: 5
        });

      const deleteBooksOperation =
        Promise.resolve({
          count: 3
        });

      const deleteUserOperation =
        Promise.resolve({
          id: 5
        });

      mocks.deleteManyBooks
        .mockReturnValue(
          deleteBooksOperation
        );

      mocks.deleteUser
        .mockReturnValue(
          deleteUserOperation
        );

      mocks.transaction
        .mockResolvedValue([
          {
            count: 3
          },
          {
            id: 5
          }
        ]);

      const result =
        await deleteUserByAdmin(
          5,
          1
        );

      expect(
        mocks.findUniqueUser
      ).toHaveBeenCalledWith({
        where: {
          id: 5
        },

        select: {
          id: true
        }
      });

      expect(
        mocks.deleteManyBooks
      ).toHaveBeenCalledWith({
        where: {
          userId: 5
        }
      });

      expect(
        mocks.deleteUser
      ).toHaveBeenCalledWith({
        where: {
          id: 5
        }
      });

      expect(
        mocks.transaction
      ).toHaveBeenCalledWith([
        deleteBooksOperation,
        deleteUserOperation
      ]);

      expect(result).toBeUndefined();
    }
  );

  it(
    "rejects when an admin tries to delete their own account",
    async () => {
      await expect(
        deleteUserByAdmin(
          1,
          1
        )
      ).rejects.toThrow(
        "You cannot delete your own administrator account."
      );

      expect(
        mocks.findUniqueUser
      ).not.toHaveBeenCalled();

      expect(
        mocks.deleteManyBooks
      ).not.toHaveBeenCalled();

      expect(
        mocks.deleteUser
      ).not.toHaveBeenCalled();

      expect(
        mocks.transaction
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "rejects when the user to delete does not exist",
    async () => {
      mocks.findUniqueUser
        .mockResolvedValue(null);

      await expect(
        deleteUserByAdmin(
          999,
          1
        )
      ).rejects.toThrow(
        "User not found."
      );

      expect(
        mocks.deleteManyBooks
      ).not.toHaveBeenCalled();

      expect(
        mocks.deleteUser
      ).not.toHaveBeenCalled();

      expect(
        mocks.transaction
      ).not.toHaveBeenCalled();
    }
  );
});

describe(
  "updateAnyBookByAdmin",
  () => {
    it(
      "allows an admin to update any existing book",
      async () => {
        const existingBook = {
          id: 7,
          title: "1984",
          userId: 10,
          status: "READING"
        };

        const updatedBook = {
          ...existingBook,
          status: "COMPLETED",
          rating: 5
        };

        mocks.findUniqueBook
          .mockResolvedValue(
            existingBook
          );

        mocks.updateBook
          .mockResolvedValue(
            updatedBook
          );

        const result =
          await updateAnyBookByAdmin(
            7,
            {
              status: "COMPLETED",
              rating: 5
            }
          );

        expect(
          mocks.findUniqueBook
        ).toHaveBeenCalledWith({
          where: {
            id: 7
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
      "rejects updating a book that does not exist",
      async () => {
        mocks.findUniqueBook
          .mockResolvedValue(null);

        await expect(
          updateAnyBookByAdmin(
            999,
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
  }
);

describe(
  "deleteAnyBookByAdmin",
  () => {
    it(
      "allows an admin to delete any existing book",
      async () => {
        mocks.findUniqueBook
          .mockResolvedValue({
            id: 7,
            title: "1984",
            userId: 10
          });

        mocks.deleteBook
          .mockResolvedValue({
            id: 7
          });

        const result =
          await deleteAnyBookByAdmin(7);

        expect(
          mocks.findUniqueBook
        ).toHaveBeenCalledWith({
          where: {
            id: 7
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
      "rejects deleting a book that does not exist",
      async () => {
        mocks.findUniqueBook
          .mockResolvedValue(null);

        await expect(
          deleteAnyBookByAdmin(999)
        ).rejects.toThrow(
          "Book not found."
        );

        expect(
          mocks.deleteBook
        ).not.toHaveBeenCalled();
      }
    );
  }
);