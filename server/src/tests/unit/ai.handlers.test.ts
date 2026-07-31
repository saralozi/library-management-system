import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  findManyBooks: vi.fn(),
  countBooks: vi.fn(),

  findManyUsers: vi.fn(),
  findFirstUser: vi.fn(),
  countUsers: vi.fn(),

  transaction: vi.fn()
}));

vi.mock(
  "../../config/prisma.js",
  () => ({
    prisma: {
      book: {
        findMany:
          mocks.findManyBooks,

        count:
          mocks.countBooks
      },

      user: {
        findMany:
          mocks.findManyUsers,

        findFirst:
          mocks.findFirstUser,

        count:
          mocks.countUsers
      },

      $transaction:
        mocks.transaction
    }
  })
);

import {
  handleBookSummary,
  handleCompareUserLibraries,
  handleCountBooks,
  handleCountUsers,
  handleGenreStatistics,
  handleListBooks,
  handleListUsers,
  handleOwnerStatistics,
  handlePopularBooks
} from "../../services/ai.handlers.js";

beforeEach(() => {
  vi.resetAllMocks();

  mocks.transaction.mockImplementation(
    async (
      operations: Promise<unknown>[]
    ) => Promise.all(operations)
  );
});

describe("handleListBooks", () => {
  it(
    "limits a regular user to their own books",
    async () => {
      mocks.findManyBooks
        .mockResolvedValue([
          {
            id: 1,
            title: "1984",
            author:
              "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            price: 12.5,
            pageCount: 328,
            rating: 5
          }
        ]);

      const result =
        await handleListBooks(
          {
            userId: 10,
            role: "USER"
          },
          {
            status: "COMPLETED"
          }
        );

      expect(
        mocks.findManyBooks
      ).toHaveBeenCalledWith({
        where: {
          userId: 10,
          status: "COMPLETED"
        },

        orderBy: {
          createdAt: "desc"
        },

        take: 20,

        select: {
          id: true,
          title: true,
          author: true,
          genre: true,
          status: true,
          price: true,
          pageCount: true,
          rating: true
        }
      });

      expect(result.intent).toBe(
        "LIST_BOOKS"
      );

      expect(result.books).toHaveLength(
        1
      );
    }
  );

  it(
    "allows an administrator to search books from any owner",
    async () => {
      mocks.findManyBooks
        .mockResolvedValue([]);

      await handleListBooks(
        {
          userId: 1,
          role: "ADMIN"
        },
        {
          ownerName: "Sara",
          genre: "Fantasy",
          sortBy: "title",
          sortOrder: "asc",
          limit: 10
        }
      );

      expect(
        mocks.findManyBooks
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            genre: {
              equals: "Fantasy",
              mode: "insensitive"
            },

            user: {
              name: {
                contains: "Sara",
                mode: "insensitive"
              }
            }
          },

          orderBy: {
            title: "asc"
          },

          take: 10
        })
      );
    }
  );

  it(
    "applies title, author, price, rating and page-count filters",
    async () => {
      mocks.findManyBooks
        .mockResolvedValue([]);

      await handleListBooks(
        {
          userId: 10,
          role: "USER"
        },
        {
          title: "hobbit",
          author: "tolkien",
          minimumPrice: 5,
          maximumPrice: 20,
          minimumRating: 4,
          maximumRating: 5,
          minimumPageCount: 100,
          maximumPageCount: 500,
          sortBy: "rating",
          sortOrder: "desc",
          limit: 5
        }
      );

      expect(
        mocks.findManyBooks
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId: 10,

            title: {
              contains: "hobbit",
              mode: "insensitive"
            },

            author: {
              contains: "tolkien",
              mode: "insensitive"
            },

            price: {
              gte: 5,
              lte: 20
            },

            rating: {
              gte: 4,
              lte: 5
            },

            pageCount: {
              gte: 100,
              lte: 500
            }
          },

          orderBy: {
            rating: "desc"
          },

          take: 5
        })
      );
    }
  );

  it(
    "converts Prisma decimal values into numbers",
    async () => {
      mocks.findManyBooks
        .mockResolvedValue([
          {
            id: 1,
            title: "1984",
            author:
              "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            price: "12.50",
            pageCount: 328,
            rating: "4.50"
          }
        ]);

      const result =
        await handleListBooks(
          {
            userId: 10,
            role: "USER"
          },
          {}
        );

      expect(
        result.books?.[0].price
      ).toBe(12.5);

      expect(
        result.books?.[0].rating
      ).toBe(4.5);
    }
  );
});

describe("handleCountBooks", () => {
  it(
    "counts only the regular user's matching books",
    async () => {
      mocks.countBooks
        .mockResolvedValue(3);

      const result =
        await handleCountBooks(
          {
            userId: 10,
            role: "USER"
          },
          {
            status: "READING"
          }
        );

      expect(
        mocks.countBooks
      ).toHaveBeenCalledWith({
        where: {
          userId: 10,
          status: "READING"
        }
      });

      expect(result).toEqual({
        intent: "COUNT_BOOKS",

        answer:
          "You have 3 matching currently-reading books in your library.",

        count: 3
      });
    }
  );

  it(
    "counts matching books across the system for an admin",
    async () => {
      mocks.countBooks
        .mockResolvedValue(8);

      const result =
        await handleCountBooks(
          {
            userId: 1,
            role: "ADMIN"
          },
          {
            genre: "Fantasy"
          }
        );

      expect(
        mocks.countBooks
      ).toHaveBeenCalledWith({
        where: {
          genre: {
            equals: "Fantasy",
            mode: "insensitive"
          }
        }
      });

      expect(result.count).toBe(8);
    }
  );
});

describe("handleListUsers", () => {
  it(
    "rejects a regular user without querying Prisma",
    async () => {
      const result =
        await handleListUsers(
          {
            userId: 10,
            role: "USER"
          },
          {}
        );

      expect(result).toEqual({
        intent: "LIST_USERS",

        answer:
          "This question is available only to administrators.",

        users: []
      });

      expect(
        mocks.findManyUsers
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "returns registered users to an administrator",
    async () => {
      const createdAt =
        new Date(
          "2026-07-26T10:00:00.000Z"
        );

      mocks.findManyUsers
        .mockResolvedValue([
          {
            id: 10,
            name: "Sara",
            email:
              "sara@example.com",
            role: "USER",
            createdAt,

            _count: {
              books: 4
            }
          }
        ]);

      const result =
        await handleListUsers(
          {
            userId: 1,
            role: "ADMIN"
          },
          {
            limit: 10
          }
        );

      expect(
        mocks.findManyUsers
      ).toHaveBeenCalledWith({
        take: 10,

        orderBy: {
          createdAt: "desc"
        },

        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,

          _count: {
            select: {
              books: true
            }
          }
        }
      });

      expect(result.users).toEqual([
        {
          id: 10,
          name: "Sara",
          email:
            "sara@example.com",
          role: "USER",
          createdAt:
            "2026-07-26T10:00:00.000Z",
          bookCount: 4
        }
      ]);
    }
  );
});

describe("handleCountUsers", () => {
  it(
    "rejects a regular user",
    async () => {
      const result =
        await handleCountUsers({
          userId: 10,
          role: "USER"
        });

      expect(result.answer).toBe(
        "This question is available only to administrators."
      );

      expect(
        mocks.countUsers
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "returns the registered-user count to an administrator",
    async () => {
      mocks.countUsers
        .mockResolvedValue(3);

      const result =
        await handleCountUsers({
          userId: 1,
          role: "ADMIN"
        });

      expect(
        mocks.countUsers
      ).toHaveBeenCalledOnce();

      expect(result).toEqual({
        intent: "COUNT_USERS",

        answer:
          "There are 3 registered users in the library system.",

        count: 3
      });
    }
  );
});

describe("handleBookSummary", () => {
  it(
    "summarizes only a regular user's library",
    async () => {
      mocks.countBooks
        .mockResolvedValueOnce(7)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(4)
        .mockResolvedValueOnce(1);

      const result =
        await handleBookSummary({
          userId: 10,
          role: "USER"
        });

      expect(
        mocks.countBooks
      ).toHaveBeenNthCalledWith(
        1,
        {
          where: {
            userId: 10
          }
        }
      );

      expect(
        mocks.countBooks
      ).toHaveBeenNthCalledWith(
        2,
        {
          where: {
            userId: 10,
            status: "READING"
          }
        }
      );

      expect(
        mocks.countBooks
      ).toHaveBeenNthCalledWith(
        3,
        {
          where: {
            userId: 10,
            status: "COMPLETED"
          }
        }
      );

      expect(
        mocks.countBooks
      ).toHaveBeenNthCalledWith(
        4,
        {
          where: {
            userId: 10,
            status: "WANT_TO_READ"
          }
        }
      );

      expect(result.data).toEqual({
        total: 7,
        reading: 2,
        completed: 4,
        wantToRead: 1
      });
    }
  );

  it(
    "summarizes all books for an administrator",
    async () => {
      mocks.countBooks
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(3)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(2);

      const result =
        await handleBookSummary({
          userId: 1,
          role: "ADMIN"
        });

      expect(
        mocks.countBooks
      ).toHaveBeenNthCalledWith(
        1,
        {
          where: {}
        }
      );

      expect(result.data).toEqual({
        total: 10,
        reading: 3,
        completed: 5,
        wantToRead: 2
      });
    }
  );
});

describe("handleGenreStatistics", () => {
  it(
    "normalizes genre capitalization and spaces",
    async () => {
      mocks.findManyBooks
        .mockResolvedValue([
          {
            genre: "Fantasy"
          },
          {
            genre: " fantasy "
          },
          {
            genre: "Dystopian"
          },
          {
            genre: "FANTASY"
          }
        ]);

      const result =
        await handleGenreStatistics({
          userId: 10,
          role: "USER"
        });

      expect(
        mocks.findManyBooks
      ).toHaveBeenCalledWith({
        where: {
          userId: 10
        },

        select: {
          genre: true
        }
      });

      expect(result.data).toEqual({
        genres: [
          {
            displayName: "Fantasy",
            count: 3
          },
          {
            displayName:
              "Dystopian",
            count: 1
          }
        ],

        mostCommonGenre: {
          displayName: "Fantasy",
          count: 3
        }
      });
    }
  );

  it(
    "returns an empty result when no usable genres exist",
    async () => {
      mocks.findManyBooks
        .mockResolvedValue([
          {
            genre: "   "
          }
        ]);

      const result =
        await handleGenreStatistics({
          userId: 10,
          role: "USER"
        });

      expect(result.data).toEqual({
        genres: [],
        mostCommonGenre: null
      });
    }
  );
});

describe("handlePopularBooks", () => {
  it(
    "rejects a regular user",
    async () => {
      const result =
        await handlePopularBooks(
          {
            userId: 10,
            role: "USER"
          },
          {}
        );

      expect(result).toEqual({
        intent: "POPULAR_BOOKS",

        answer:
          "This question is available only to administrators.",

        data: {
          books: []
        }
      });

      expect(
        mocks.findManyBooks
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "counts distinct owners of the same normalized title",
    async () => {
      mocks.findManyBooks
        .mockResolvedValue([
          {
            title: "The Hobbit",
            author:
              "J. R. R. Tolkien",
            userId: 1
          },
          {
            title:
              "  the   hobbit ",
            author:
              "J. R. R. Tolkien",
            userId: 2
          },
          {
            title: "THE HOBBIT",
            author:
              "J. R. R. Tolkien",
            userId: 2
          },
          {
            title: "1984",
            author:
              "George Orwell",
            userId: 1
          }
        ]);

      const result =
        await handlePopularBooks(
          {
            userId: 1,
            role: "ADMIN"
          },
          {
            limit: 5
          }
        );

      expect(result.data).toEqual({
        books: [
          {
            title: "The Hobbit",
            author:
              "J. R. R. Tolkien",
            ownerCount: 2
          },
          {
            title: "1984",
            author:
              "George Orwell",
            ownerCount: 1
          }
        ],

        mostPopularBook: {
          title: "The Hobbit",
          author:
            "J. R. R. Tolkien",
          ownerCount: 2
        }
      });
    }
  );

  it(
    "does not count duplicate copies from the same owner twice",
    async () => {
      mocks.findManyBooks
        .mockResolvedValue([
          {
            title: "1984",
            author:
              "George Orwell",
            userId: 1
          },
          {
            title: "  1984 ",
            author:
              "George Orwell",
            userId: 1
          }
        ]);

      const result =
        await handlePopularBooks(
          {
            userId: 1,
            role: "ADMIN"
          },
          {}
        );

      expect(
        (
          result.data as {
            mostPopularBook: {
              ownerCount: number;
            };
          }
        ).mostPopularBook.ownerCount
      ).toBe(1);
    }
  );
});

describe("handleOwnerStatistics", () => {
  it(
    "rejects a regular user",
    async () => {
      const result =
        await handleOwnerStatistics(
          {
            userId: 10,
            role: "USER"
          },
          {}
        );

      expect(result).toEqual({
        intent: "OWNER_STATISTICS",

        answer:
          "This question is available only to administrators.",

        data: {
          users: []
        }
      });

      expect(
        mocks.findManyUsers
      ).not.toHaveBeenCalled();
    }
  );

  it(
    "returns users ordered by total book count",
    async () => {
      mocks.findManyUsers
        .mockResolvedValue([
          {
            id: 1,
            name: "Sara",
            email:
              "sara@example.com",

            books: [
              {
                status: "COMPLETED"
              },
              {
                status: "READING"
              }
            ]
          },
          {
            id: 2,
            name: "Anna",
            email:
              "anna@example.com",

            books: [
              {
                status: "COMPLETED"
              },
              {
                status: "READING"
              },
              {
                status:
                  "WANT_TO_READ"
              }
            ]
          }
        ]);

      const result =
        await handleOwnerStatistics(
          {
            userId: 1,
            role: "ADMIN"
          },
          {}
        );

      expect(result.data).toEqual({
        users: [
          {
            id: 2,
            name: "Anna",
            email:
              "anna@example.com",
            bookCount: 3
          },
          {
            id: 1,
            name: "Sara",
            email:
              "sara@example.com",
            bookCount: 2
          }
        ],

        topOwner: {
          id: 2,
          name: "Anna",
          email:
            "anna@example.com",
          bookCount: 3
        }
      });
    }
  );

  it(
    "counts only books with the requested reading status",
    async () => {
      mocks.findManyUsers
        .mockResolvedValue([
          {
            id: 1,
            name: "Sara",
            email:
              "sara@example.com",

            books: [
              {
                status: "COMPLETED"
              },
              {
                status: "COMPLETED"
              },
              {
                status: "READING"
              }
            ]
          },
          {
            id: 2,
            name: "Anna",
            email:
              "anna@example.com",

            books: [
              {
                status: "COMPLETED"
              }
            ]
          }
        ]);

      const result =
        await handleOwnerStatistics(
          {
            userId: 1,
            role: "ADMIN"
          },
          {
            status: "COMPLETED"
          }
        );

      expect(
        (
          result.data as {
            topOwner: {
              name: string;
              bookCount: number;
            };
          }
        ).topOwner
      ).toEqual({
        id: 1,
        name: "Sara",
        email:
          "sara@example.com",
        bookCount: 2
      });
    }
  );
});

describe(
  "handleCompareUserLibraries",
  () => {
    it(
      "rejects a regular user",
      async () => {
        const result =
          await handleCompareUserLibraries(
            {
              userId: 10,
              role: "USER"
            },
            {
              firstOwnerName:
                "Sara",

              secondOwnerName:
                "Anna"
            }
          );

        expect(result).toEqual({
          intent:
            "COMPARE_USER_LIBRARIES",

          answer:
            "This question is available only to administrators.",

          commonBooks: []
        });

        expect(
          mocks.findFirstUser
        ).not.toHaveBeenCalled();
      }
    );

    it(
      "requires the first owner's name",
      async () => {
        const result =
          await handleCompareUserLibraries(
            {
              userId: 1,
              role: "ADMIN"
            },
            {}
          );

        expect(result).toEqual({
          intent:
            "COMPARE_USER_LIBRARIES",

          answer:
            "Please provide the name of the first user.",

          commonBooks: []
        });
      }
    );

    it(
      "returns books owned by both selected users",
      async () => {
        mocks.findFirstUser
          .mockResolvedValue({
            id: 1,
            name: "Sara",

            books: [
              {
                title: "1984",
                author:
                  "George Orwell"
              },
              {
                title:
                  "The Hobbit",
                author:
                  "J. R. R. Tolkien"
              },
              {
                title: "Dune",
                author:
                  "Frank Herbert"
              }
            ]
          });

        mocks.findManyUsers
          .mockResolvedValue([
            {
              name: "Anna",

              books: [
                {
                  title:
                    "  THE   HOBBIT ",
                  author:
                    "J. R. R. Tolkien"
                },
                {
                  title: "1984",
                  author:
                    "George Orwell"
                },
                {
                  title:
                    "Pride and Prejudice",
                  author:
                    "Jane Austen"
                }
              ]
            }
          ]);

        const result =
          await handleCompareUserLibraries(
            {
              userId: 1,
              role: "ADMIN"
            },
            {
              firstOwnerName:
                "Sara",

              secondOwnerName:
                "Anna"
            }
          );

        expect(
          mocks.findFirstUser
        ).toHaveBeenCalledWith({
          where: {
            name: {
              contains: "Sara",
              mode: "insensitive"
            }
          },

          select: {
            id: true,
            name: true,

            books: {
              select: {
                title: true,
                author: true
              }
            }
          }
        });

        expect(
          mocks.findManyUsers
        ).toHaveBeenCalledWith({
          where: {
            id: {
              not: 1
            },

            name: {
              contains: "Anna",
              mode: "insensitive"
            }
          },

          select: {
            name: true,

            books: {
              select: {
                title: true,
                author: true
              }
            }
          }
        });

        expect(
          result.commonBooks
        ).toEqual([
          {
            title: "1984",
            author:
              "George Orwell",

            ownerNames: [
              "Sara",
              "Anna"
            ]
          },
          {
            title:
              "The Hobbit",
            author:
              "J. R. R. Tolkien",

            ownerNames: [
              "Sara",
              "Anna"
            ]
          }
        ]);

        expect(result.answer).toBe(
          "Sara and Anna have 2 books in common."
        );
      }
    );

    it(
      "returns no common books when the libraries do not overlap",
      async () => {
        mocks.findFirstUser
          .mockResolvedValue({
            id: 1,
            name: "Sara",

            books: [
              {
                title: "Dune",
                author:
                  "Frank Herbert"
              }
            ]
          });

        mocks.findManyUsers
          .mockResolvedValue([
            {
              name: "Anna",

              books: [
                {
                  title: "1984",
                  author:
                    "George Orwell"
                }
              ]
            }
          ]);

        const result =
          await handleCompareUserLibraries(
            {
              userId: 1,
              role: "ADMIN"
            },
            {
              firstOwnerName:
                "Sara",

              secondOwnerName:
                "Anna"
            }
          );

        expect(
          result.commonBooks
        ).toEqual([]);

        expect(result.answer).toBe(
          "Sara and Anna have no books in common."
        );
      }
    );

    it(
      "returns an empty result when the first owner is not found",
      async () => {
        mocks.findFirstUser
          .mockResolvedValue(null);

        const result =
          await handleCompareUserLibraries(
            {
              userId: 1,
              role: "ADMIN"
            },
            {
              firstOwnerName:
                "Missing"
            }
          );

        expect(result).toEqual({
          intent:
            "COMPARE_USER_LIBRARIES",

          answer:
            "I could not find a user named Missing.",

          commonBooks: []
        });

        expect(
          mocks.findManyUsers
        ).not.toHaveBeenCalled();
      }
    );

    it(
      "returns an empty result when the second owner is not found",
      async () => {
        mocks.findFirstUser
          .mockResolvedValue({
            id: 1,
            name: "Sara",
            books: []
          });

        mocks.findManyUsers
          .mockResolvedValue([]);

        const result =
          await handleCompareUserLibraries(
            {
              userId: 1,
              role: "ADMIN"
            },
            {
              firstOwnerName:
                "Sara",

              secondOwnerName:
                "Missing"
            }
          );

        expect(result).toEqual({
          intent:
            "COMPARE_USER_LIBRARIES",

          answer:
            "I could not find a user named Missing.",

          commonBooks: []
        });
      }
    );
  }
);