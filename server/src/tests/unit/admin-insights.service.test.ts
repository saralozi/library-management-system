import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  findManyBooks: vi.fn(),
  findManyUsers: vi.fn(),
  findFirstUser: vi.fn(),
  countUsers: vi.fn()
}));

vi.mock(
  "../../config/prisma.js",
  () => ({
    prisma: {
      book: {
        findMany:
          mocks.findManyBooks
      },

      user: {
        findMany:
          mocks.findManyUsers,
        findFirst:
          mocks.findFirstUser,
        count:
          mocks.countUsers
      }
    }
  })
);

import {
  getAdminLibraryInsights,
  getAdminUserInsights
} from "../../services/admin-insights.service.js";

const systemDate =
  new Date(
    "2026-07-31T12:00:00.000Z"
  );

beforeEach(() => {
  vi.resetAllMocks();

  vi.useFakeTimers();

  vi.setSystemTime(
    systemDate
  );
});

afterEach(() => {
  vi.useRealTimers();
});

describe(
  "getAdminLibraryInsights",
  () => {
    it(
      "calculates platform insights from completed books",
      async () => {
        mocks.findManyBooks
          .mockResolvedValue([
            {
              id: 1,
              title:
                "The Hobbit",
              author:
                "J. R. R. Tolkien",
              genre: "Fantasy",
              status:
                "COMPLETED",
              rating: 5,
              pageCount: 300,
              createdAt:
                new Date(
                  "2026-06-01"
                ),
              updatedAt:
                new Date(
                  "2026-07-30"
                )
            },
            {
              id: 2,
              title:
                "The Fellowship of the Ring",
              author:
                "J. R. R. Tolkien",
              genre: "Fantasy",
              status:
                "COMPLETED",
              rating: null,
              pageCount: null,
              createdAt:
                new Date(
                  "2026-05-01"
                ),
              updatedAt:
                new Date(
                  "2026-06-01"
                )
            },
            {
              id: 3,
              title: "Dune",
              author:
                "Frank Herbert",
              genre:
                "Science Fiction",
              status: "READING",
              rating: 4,
              pageCount: 500,
              createdAt:
                new Date(
                  "2026-07-01"
                ),
              updatedAt:
                new Date(
                  "2026-07-20"
                )
            },
            {
              id: 4,
              title: "1984",
              author:
                "George Orwell",
              genre:
                "Dystopian",
              status:
                "WANT_TO_READ",
              rating: null,
              pageCount: 200,
              createdAt:
                new Date(
                  "2026-06-10"
                ),
              updatedAt:
                new Date(
                  "2026-06-10"
                )
            }
          ]);

        mocks.findManyUsers
          .mockResolvedValue([
            {
              id: 10,
              name: "Sara",
              createdAt:
                new Date(
                  "2026-01-01"
                ),
              updatedAt:
                new Date(
                  "2026-07-25"
                ),

              books: [
                {
                  status:
                    "COMPLETED",
                  rating: 5,
                  createdAt:
                    new Date(
                      "2026-06-01"
                    ),
                  updatedAt:
                    new Date(
                      "2026-07-30"
                    )
                },
                {
                  status:
                    "READING",
                  rating: 4,
                  createdAt:
                    new Date(
                      "2026-07-01"
                    ),
                  updatedAt:
                    new Date(
                      "2026-07-20"
                    )
                }
              ]
            },
            {
              id: 20,
              name: "Anna",
              createdAt:
                new Date(
                  "2026-01-01"
                ),
              updatedAt:
                new Date(
                  "2026-06-01"
                ),
              books: []
            }
          ]);

        const result =
          await getAdminLibraryInsights();

        expect(
          mocks.findManyBooks
        ).toHaveBeenCalledWith({
          select: {
            id: true,
            title: true,
            author: true,
            genre: true,
            status: true,
            rating: true,
            pageCount: true,
            createdAt: true,
            updatedAt: true
          }
        });

        expect(
          mocks.findManyUsers
        ).toHaveBeenCalledWith({
          where: {
            role: "USER"
          },

          select: {
            id: true,
            name: true,
            createdAt: true,
            updatedAt: true,

            books: {
              select: {
                status: true,
                rating: true,
                createdAt: true,
                updatedAt: true
              }
            }
          }
        });

        expect(result.source).toBe(
          "COMPLETED_BOOKS"
        );

        expect(result.genres).toEqual([
          {
            genre: "Fantasy",
            count: 2,
            percentage: 100
          }
        ]);

        expect(result.topGenre).toEqual({
          genre: "Fantasy",
          count: 2,
          percentage: 100
        });

        expect(result.authors).toEqual([
          {
            author:
              "J. R. R. Tolkien",
            count: 2
          }
        ]);

        expect(result.topAuthor).toEqual({
          author:
            "J. R. R. Tolkien",
          count: 2
        });

        expect(
          result.readingStatuses
        ).toEqual([
          {
            status:
              "WANT_TO_READ",
            count: 1,
            percentage: 25
          },
          {
            status: "READING",
            count: 1,
            percentage: 25
          },
          {
            status:
              "COMPLETED",
            count: 2,
            percentage: 50
          },
          {
            status:
              "ABANDONED",
            count: 0,
            percentage: 0
          }
        ]);

        expect(
          result.activeUsers[0]
        ).toEqual(
          expect.objectContaining({
            id: 10,
            name: "Sara",
            totalBooks: 2,
            completedBooks: 1,
            readingBooks: 1,
            ratedBooks: 2,
            recentlyUpdatedBooks: 2,
            momentumScore: 25,
            activityLevel:
              "LOW_ACTIVITY",
            lastActivityAt:
              new Date(
                "2026-07-30"
              )
          })
        );

        expect(
          result.mostActiveUser?.name
        ).toBe("Sara");

        expect(
          result.needsAttention
            .usersWithNoBooks
        ).toEqual({
          count: 1,
          users: [
            {
              id: 20,
              name: "Anna"
            }
          ]
        });

        expect(
          result.needsAttention
            .inactiveUsers
        ).toEqual({
          count: 1,
          users: [
            {
              id: 20,
              name: "Anna"
            }
          ]
        });

        expect(
          result.needsAttention
            .booksWithoutRating
        ).toEqual({
          count: 2,
          books: [
            {
              id: 2,
              title:
                "The Fellowship of the Ring",
              author:
                "J. R. R. Tolkien"
            },
            {
              id: 4,
              title: "1984",
              author:
                "George Orwell"
            }
          ]
        });

        expect(
          result.needsAttention
            .booksWithoutPageCount
        ).toEqual({
          count: 1,
          books: [
            {
              id: 2,
              title:
                "The Fellowship of the Ring",
              author:
                "J. R. R. Tolkien"
            }
          ]
        });

        expect(
          result.platformAverages
        ).toEqual({
          booksPerUser: 2,
          completedBooksPerUser:
            1,
          completionRate: 50,
          averageRating: 4.5,
          averagePageCount: 333
        });
      }
    );

    it(
      "uses all books when there are no completed books",
      async () => {
        mocks.findManyBooks
          .mockResolvedValue([
            {
              id: 1,
              title: "Dune",
              author:
                "Frank Herbert",
              genre:
                "Science Fiction",
              status: "READING",
              rating: 5,
              pageCount: 500,
              createdAt:
                new Date(
                  "2026-07-01"
                ),
              updatedAt:
                new Date(
                  "2026-07-20"
                )
            },
            {
              id: 2,
              title:
                "Dune Messiah",
              author:
                "Frank Herbert",
              genre:
                "Science Fiction",
              status:
                "WANT_TO_READ",
              rating: null,
              pageCount: 300,
              createdAt:
                new Date(
                  "2026-07-02"
                ),
              updatedAt:
                new Date(
                  "2026-07-21"
                )
            }
          ]);

        mocks.findManyUsers
          .mockResolvedValue([]);

        const result =
          await getAdminLibraryInsights();

        expect(result.source).toBe(
          "ALL_BOOKS"
        );

        expect(result.topGenre).toEqual({
          genre:
            "Science Fiction",
          count: 2,
          percentage: 100
        });

        expect(result.topAuthor).toEqual({
          author:
            "Frank Herbert",
          count: 2
        });

        expect(
          result.platformAverages
        ).toEqual({
          booksPerUser: 0,
          completedBooksPerUser:
            0,
          completionRate: 0,
          averageRating: 5,
          averagePageCount: 400
        });
      }
    );

    it(
      "returns safe empty values when the platform has no books or users",
      async () => {
        mocks.findManyBooks
          .mockResolvedValue([]);

        mocks.findManyUsers
          .mockResolvedValue([]);

        const result =
          await getAdminLibraryInsights();

        expect(result).toEqual(
          expect.objectContaining({
            source: "ALL_BOOKS",
            genres: [],
            topGenre: null,
            authors: [],
            topAuthor: null,
            activeUsers: [],
            mostActiveUser: null,

            platformAverages: {
              booksPerUser: 0,
              completedBooksPerUser:
                0,
              completionRate: 0,
              averageRating: null,
              averagePageCount: null
            }
          })
        );

        expect(
          result.readingStatuses
        ).toEqual([
          {
            status:
              "WANT_TO_READ",
            count: 0,
            percentage: 0
          },
          {
            status: "READING",
            count: 0,
            percentage: 0
          },
          {
            status:
              "COMPLETED",
            count: 0,
            percentage: 0
          },
          {
            status:
              "ABANDONED",
            count: 0,
            percentage: 0
          }
        ]);
      }
    );
  }
);

describe(
  "getAdminUserInsights",
  () => {
    it(
      "rejects when the selected user does not exist",
      async () => {
        mocks.findFirstUser
          .mockResolvedValue(null);

        await expect(
          getAdminUserInsights(999)
        ).rejects.toThrow(
          "User not found."
        );

        expect(
          mocks.countUsers
        ).not.toHaveBeenCalled();

        expect(
          mocks.findManyBooks
        ).not.toHaveBeenCalled();
      }
    );

    it(
      "calculates detailed insights for a selected user",
      async () => {
        mocks.findFirstUser
          .mockResolvedValue({
            id: 10,
            name: "Sara",
            email:
              "sara@example.com",
            createdAt:
              new Date(
                "2026-01-01"
              ),
            updatedAt:
              new Date(
                "2026-07-15"
              ),

            books: [
              {
                id: 1,
                title:
                  "The Hobbit",
                author:
                  "J. R. R. Tolkien",
                genre: "Fantasy",
                status:
                  "COMPLETED",
                rating: 5,
                pageCount: 300,
                createdAt:
                  new Date(
                    "2026-06-01"
                  ),
                updatedAt:
                  new Date(
                    "2026-07-30"
                  )
              },
              {
                id: 2,
                title:
                  "The Fellowship of the Ring",
                author:
                  "J. R. R. Tolkien",
                genre: "Fantasy",
                status:
                  "COMPLETED",
                rating: 4,
                pageCount: 400,
                createdAt:
                  new Date(
                    "2026-06-05"
                  ),
                updatedAt:
                  new Date(
                    "2026-07-10"
                  )
              },
              {
                id: 3,
                title: "Dune",
                author:
                  "Frank Herbert",
                genre:
                  "Science Fiction",
                status: "READING",
                rating: null,
                pageCount: 500,
                createdAt:
                  new Date(
                    "2026-07-01"
                  ),
                updatedAt:
                  new Date(
                    "2026-07-20"
                  )
              },
              {
                id: 4,
                title:
                  "Murder on the Orient Express",
                author:
                  "Agatha Christie",
                genre: "Mystery",
                status:
                  "WANT_TO_READ",
                rating: null,
                pageCount: null,
                createdAt:
                  new Date(
                    "2026-06-10"
                  ),
                updatedAt:
                  new Date(
                    "2026-06-15"
                  )
              }
            ]
          });

        mocks.countUsers
          .mockResolvedValue(2);

        mocks.findManyBooks
          .mockResolvedValue([
            {
              status:
                "COMPLETED",
              rating: 5,
              pageCount: 300
            },
            {
              status:
                "COMPLETED",
              rating: 4,
              pageCount: 400
            },
            {
              status:
                "COMPLETED",
              rating: 3,
              pageCount: 500
            },
            {
              status: "READING",
              rating: null,
              pageCount: 200
            },
            {
              status:
                "WANT_TO_READ",
              rating: null,
              pageCount: null
            },
            {
              status:
                "ABANDONED",
              rating: null,
              pageCount: null
            }
          ]);

        const result =
          await getAdminUserInsights(
            10
          );

        expect(
          mocks.findFirstUser
        ).toHaveBeenCalledWith({
          where: {
            id: 10,
            role: "USER"
          },

          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
            updatedAt: true,

            books: {
              select: {
                id: true,
                title: true,
                author: true,
                genre: true,
                status: true,
                rating: true,
                pageCount: true,
                createdAt: true,
                updatedAt: true
              }
            }
          }
        });

        expect(
          mocks.countUsers
        ).toHaveBeenCalledWith({
          where: {
            role: "USER"
          }
        });

        expect(
          mocks.findManyBooks
        ).toHaveBeenCalledWith({
          where: {
            user: {
              role: "USER"
            }
          },

          select: {
            status: true,
            rating: true,
            pageCount: true
          }
        });

        expect(result.user).toEqual({
          id: 10,
          name: "Sara",
          email:
            "sara@example.com"
        });

        expect(
          result.statistics
        ).toEqual({
          totalBooks: 4,
          completedBooks: 2,
          readingBooks: 1,
          wantToReadBooks: 1,
          abandonedBooks: 0,
          completionRate: 50,
          averageRating: 4.5,
          averagePageCount: 400,
          bookLengthPreference:
            "MEDIUM",
          momentumScore: 38,
          activityLevel:
            "LOW_ACTIVITY",
          lastActivityAt:
            new Date(
              "2026-07-30"
            )
        });

        expect(result.topGenre).toEqual({
          genre: "Fantasy",
          count: 2,
          percentage: 100
        });

        expect(result.topAuthor).toEqual({
          author:
            "J. R. R. Tolkien",
          count: 2
        });

        expect(result.genres).toEqual([
          {
            genre: "Fantasy",
            count: 2,
            percentage: 100
          }
        ]);

        expect(result.authors).toEqual([
          {
            author:
              "J. R. R. Tolkien",
            count: 2
          }
        ]);

        expect(
          result.platformAverages
        ).toEqual({
          booksPerUser: 3,
          completedBooksPerUser:
            1.5,
          completionRate: 50,
          averageRating: 4,
          averagePageCount: 350
        });

        expect(
          result.comparison
        ).toEqual({
          totalBooks: {
            userValue: 4,
            platformValue: 3,
            difference: 1
          },

          completedBooks: {
            userValue: 2,
            platformValue: 1.5,
            difference: 0.5
          },

          completionRate: {
            userValue: 50,
            platformValue: 50,
            difference: 0
          },

          averageRating: {
            userValue: 4.5,
            platformValue: 4,
            difference: 0.5
          },

          averagePageCount: {
            userValue: 400,
            platformValue: 350,
            difference: 50
          }
        });

        expect(result.evidence).toEqual({
          totalBooks: 4,
          completedBooks: 2,
          ratedBooks: 2,
          booksWithPageCount: 3
        });

        expect(result.summary).toBe(
          "Sara mainly reads Fantasy. " +
            "J. R. R. Tolkien is their most-read author. " +
            "They have completed 2 books, giving them a 50% completion rate, which is equal to the platform average. " +
            "They tend to choose medium-length books, averaging 400 pages. " +
            "Their average rating is 4.5 out of 5. " +
            "Their recent library activity is low."
        );
      }
    );

    it(
      "uses all user books for habits when none are completed",
      async () => {
        mocks.findFirstUser
          .mockResolvedValue({
            id: 10,
            name: "Sara",
            email:
              "sara@example.com",
            createdAt:
              new Date(
                "2026-01-01"
              ),
            updatedAt:
              new Date(
                "2026-07-25"
              ),

            books: [
              {
                id: 1,
                title: "Dune",
                author:
                  "Frank Herbert",
                genre:
                  "Science Fiction",
                status: "READING",
                rating: 5,
                pageCount: 500,
                createdAt:
                  new Date(
                    "2026-07-01"
                  ),
                updatedAt:
                  new Date(
                    "2026-07-25"
                  )
              },
              {
                id: 2,
                title:
                  "Dune Messiah",
                author:
                  "Frank Herbert",
                genre:
                  "Science Fiction",
                status:
                  "WANT_TO_READ",
                rating: null,
                pageCount: 450,
                createdAt:
                  new Date(
                    "2026-07-02"
                  ),
                updatedAt:
                  new Date(
                    "2026-07-20"
                  )
              }
            ]
          });

        mocks.countUsers
          .mockResolvedValue(1);

        mocks.findManyBooks
          .mockResolvedValue([
            {
              status: "READING",
              rating: 5,
              pageCount: 500
            },
            {
              status:
                "WANT_TO_READ",
              rating: null,
              pageCount: 450
            }
          ]);

        const result =
          await getAdminUserInsights(
            10
          );

        expect(result.topGenre).toEqual({
          genre:
            "Science Fiction",
          count: 2,
          percentage: 100
        });

        expect(result.topAuthor).toEqual({
          author:
            "Frank Herbert",
          count: 2
        });

        expect(
          result.statistics
            .completedBooks
        ).toBe(0);

        expect(
          result.statistics
            .bookLengthPreference
        ).toBe("LONG");

        expect(result.summary).toContain(
          "They have not completed a book yet."
        );
      }
    );

    it(
      "returns safe values and a no-data summary for a user with no books",
      async () => {
        mocks.findFirstUser
          .mockResolvedValue({
            id: 10,
            name: "Sara",
            email:
              "sara@example.com",
            createdAt:
              new Date(
                "2026-01-01"
              ),
            updatedAt:
              new Date(
                "2026-06-01"
              ),
            books: []
          });

        mocks.countUsers
          .mockResolvedValue(1);

        mocks.findManyBooks
          .mockResolvedValue([]);

        const result =
          await getAdminUserInsights(
            10
          );

        expect(
          result.statistics
        ).toEqual({
          totalBooks: 0,
          completedBooks: 0,
          readingBooks: 0,
          wantToReadBooks: 0,
          abandonedBooks: 0,
          completionRate: 0,
          averageRating: null,
          averagePageCount: null,
          bookLengthPreference:
            "UNKNOWN",
          momentumScore: 0,
          activityLevel:
            "INACTIVE",
          lastActivityAt:
            new Date(
              "2026-06-01"
            )
        });

        expect(result.topGenre).toBeNull();
        expect(result.topAuthor).toBeNull();
        expect(result.genres).toEqual([]);
        expect(result.authors).toEqual([]);

        expect(result.summary).toBe(
          "Sara has not added any books yet, so there is not enough data to summarize their reading habits."
        );

        expect(result.evidence).toEqual({
          totalBooks: 0,
          completedBooks: 0,
          ratedBooks: 0,
          booksWithPageCount: 0
        });
      }
    );
  }
);