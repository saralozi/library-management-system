import { ReadingStatus, Role} from "../generated/prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../errors/AppError.js";

// Shared Types

type InsightSource =
  | "COMPLETED_BOOKS"
  | "ALL_BOOKS";

type ActivityLevel =
  | "HIGHLY_ACTIVE"
  | "MODERATELY_ACTIVE"
  | "LOW_ACTIVITY"
  | "INACTIVE";

type BookLengthPreference =
  | "SHORT"
  | "MEDIUM"
  | "LONG"
  | "UNKNOWN";

type GenreInsight = {
  genre: string;
  count: number;
  percentage: number;
};

type AuthorInsight = {
  author: string;
  count: number;
};

type ReadingStatusInsight = {
  status: ReadingStatus;
  count: number;
  percentage: number;
};

type ActiveUserInsight = {
  id: number;
  name: string;
  totalBooks: number;
  completedBooks: number;
  readingBooks: number;
  ratedBooks: number;
  recentlyUpdatedBooks: number;
  momentumScore: number;
  activityLevel: ActivityLevel;
  lastActivityAt: Date;
};

type PlatformAverages = {
  booksPerUser: number;
  completedBooksPerUser: number;
  completionRate: number;
  averageRating: number | null;
  averagePageCount: number | null;
};

type UserComparisonValue = {
  userValue: number | null;
  platformValue: number | null;
  difference: number | null;
};

const THIRTY_DAYS_IN_MS =
  30 * 24 * 60 * 60 * 1000;

// Main dashboard insights

export const getAdminLibraryInsights =
  async () => {
    const thirtyDaysAgo =
      new Date(
        Date.now() -
          THIRTY_DAYS_IN_MS
      );

    const [books, users] =
      await Promise.all([
        prisma.book.findMany({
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
        }),

        prisma.user.findMany({
          where: {
            role: Role.USER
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
        })
      ]);

// Genre and author insights

    const completedBooks =
      books.filter(
        (book) =>
          book.status ===
          ReadingStatus.COMPLETED
      );

    const booksForReadingInsights =
      completedBooks.length > 0
        ? completedBooks
        : books;

    const source: InsightSource =
      completedBooks.length > 0
        ? "COMPLETED_BOOKS"
        : "ALL_BOOKS";

    const genreCounts =
      new Map<string, number>();

    const authorCounts =
      new Map<string, number>();

    for (
      const book of
      booksForReadingInsights
    ) {
      const genre =
        normalizeText(
          book.genre,
          "Uncategorized"
        );

      const author =
        normalizeText(
          book.author,
          "Unknown author"
        );

      incrementMap(
        genreCounts,
        genre
      );

      incrementMap(
        authorCounts,
        author
      );
    }

    const genres =
      createGenreInsights(
        genreCounts,
        booksForReadingInsights.length
      );

    const authors =
      createAuthorInsights(
        authorCounts
      );

// Reading status distribution

    const statusCounts =
      new Map<
        ReadingStatus,
        number
      >([
        [
          ReadingStatus.WANT_TO_READ,
          0
        ],
        [
          ReadingStatus.READING,
          0
        ],
        [
          ReadingStatus.COMPLETED,
          0
        ],
        [
          ReadingStatus.ABANDONED,
          0
        ]
      ]);

    for (const book of books) {
      statusCounts.set(
        book.status,
        (
          statusCounts.get(
            book.status
          ) ?? 0
        ) + 1
      );
    }

    const readingStatuses:
      ReadingStatusInsight[] =
      Array.from(
        statusCounts.entries()
      ).map(
        ([status, count]) => ({
          status,
          count,
          percentage:
            calculatePercentage(
              count,
              books.length
            )
        })
      );

// Most active users

    const activeUsers:
      ActiveUserInsight[] =
      users
        .map((user) => {
          const completedCount =
            user.books.filter(
              (book) =>
                book.status ===
                ReadingStatus.COMPLETED
            ).length;

          const readingCount =
            user.books.filter(
              (book) =>
                book.status ===
                ReadingStatus.READING
            ).length;

          const ratedCount =
            user.books.filter(
              (book) =>
                book.rating !== null
            ).length;

          const recentlyUpdatedCount =
            user.books.filter(
              (book) =>
                book.updatedAt >=
                thirtyDaysAgo
            ).length;

          const lastBookActivity =
            getLatestDate(
              user.books.map(
                (book) =>
                  book.updatedAt
              )
            );

          const lastActivityAt =
            lastBookActivity &&
            lastBookActivity >
              user.updatedAt
              ? lastBookActivity
              : user.updatedAt;

          const momentumScore =
            calculateMomentumScore({
              completedBooks:
                completedCount,
              readingBooks:
                readingCount,
              ratedBooks:
                ratedCount,
              recentlyUpdatedBooks:
                recentlyUpdatedCount
            });

          return {
            id: user.id,
            name: user.name,
            totalBooks:
              user.books.length,
            completedBooks:
              completedCount,
            readingBooks:
              readingCount,
            ratedBooks:
              ratedCount,
            recentlyUpdatedBooks:
              recentlyUpdatedCount,
            momentumScore,
            activityLevel:
              getActivityLevel(
                momentumScore,
                lastActivityAt,
                thirtyDaysAgo
              ),
            lastActivityAt
          };
        })
        .sort(
          (
            firstUser,
            secondUser
          ) =>
            secondUser.momentumScore -
              firstUser.momentumScore ||
            secondUser.completedBooks -
              firstUser.completedBooks
        )
        .slice(0, 5);

  
    //Needs Attention

    const usersWithNoBooks =
      users.filter(
        (user) =>
          user.books.length === 0
      );

    const inactiveUsers =
      users.filter((user) => {
        const lastBookActivity =
          getLatestDate(
            user.books.map(
              (book) =>
                book.updatedAt
            )
          );

        const lastActivityAt =
          lastBookActivity &&
          lastBookActivity >
            user.updatedAt
            ? lastBookActivity
            : user.updatedAt;

        return (
          lastActivityAt <
          thirtyDaysAgo
        );
      });

    const booksWithoutRating =
      books.filter(
        (book) =>
          book.rating === null
      );

    const booksWithoutPageCount =
      books.filter(
        (book) =>
          book.pageCount === null
      );

    const needsAttention = {
      usersWithNoBooks: {
        count:
          usersWithNoBooks.length,

        users:
          usersWithNoBooks
            .slice(0, 5)
            .map((user) => ({
              id: user.id,
              name: user.name
            }))
      },

      inactiveUsers: {
        count:
          inactiveUsers.length,

        users:
          inactiveUsers
            .slice(0, 5)
            .map((user) => ({
              id: user.id,
              name: user.name
            }))
      },

      booksWithoutRating: {
        count:
          booksWithoutRating.length,

        books:
          booksWithoutRating
            .slice(0, 5)
            .map((book) => ({
              id: book.id,
              title: book.title,
              author: book.author
            }))
      },

      booksWithoutPageCount: {
        count:
          booksWithoutPageCount.length,

        books:
          booksWithoutPageCount
            .slice(0, 5)
            .map((book) => ({
              id: book.id,
              title: book.title,
              author: book.author
            }))
      }
    };

   
  // Platform averages
  
    const platformAverages =
      calculatePlatformAverages(
        books,
        users.length
      );

    return {
      source,

      genres,
      topGenre:
        genres[0] ?? null,

      authors,
      topAuthor:
        authors[0] ?? null,

      readingStatuses,

      activeUsers,

      mostActiveUser:
        activeUsers[0] ?? null,

      needsAttention,

      platformAverages
    };
  };

// Selected-user insights

export const getAdminUserInsights =
  async (
    userId: number
  ) => {
    const user =
      await prisma.user.findFirst({
        where: {
          id: userId,
          role: Role.USER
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

    if (!user) {
      throw new AppError(
        "User not found.",
        404,
        "USER_NOT_FOUND"
      );
    }

    const allUsers =
      await prisma.user.count({
        where: {
          role: Role.USER
        }
      });

    const allBooks =
      await prisma.book.findMany({
        where: {
          user: {
            role: Role.USER
          }
        },

        select: {
          status: true,
          rating: true,
          pageCount: true
        }
      });

    const platformAverages =
      calculatePlatformAverages(
        allBooks,
        allUsers
      );

    const totalBooks =
      user.books.length;

    const completedBooks =
      user.books.filter(
        (book) =>
          book.status ===
          ReadingStatus.COMPLETED
      );

    const readingBooks =
      user.books.filter(
        (book) =>
          book.status ===
          ReadingStatus.READING
      );

    const wantToReadBooks =
      user.books.filter(
        (book) =>
          book.status ===
          ReadingStatus.WANT_TO_READ
      );

    const abandonedBooks =
      user.books.filter(
        (book) =>
          book.status ===
          ReadingStatus.ABANDONED
      );

    const completedCount =
      completedBooks.length;

    const completionRate =
      calculatePercentage(
        completedCount,
        totalBooks
      );

    const ratedBooks =
      user.books.filter(
        (book) =>
          book.rating !== null
      );

    const averageRating =
      ratedBooks.length === 0
        ? null
        : roundNumber(
            ratedBooks.reduce(
              (total, book) =>
                total +
                Number(
                  book.rating
                ),
              0
            ) /
              ratedBooks.length
          );

    const booksWithPageCount =
      user.books.filter(
        (
          book
        ): book is typeof book & {
          pageCount: number;
        } =>
          book.pageCount !== null
      );

    const averagePageCount =
      booksWithPageCount.length ===
      0
        ? null
        : Math.round(
            booksWithPageCount.reduce(
              (total, book) =>
                total +
                book.pageCount,
              0
            ) /
              booksWithPageCount.length
          );

    const bookLengthPreference =
      getBookLengthPreference(
        averagePageCount
      );

    /*
     * Prefer completed books when
     * calculating reading habits.
     * Fall back to the whole library
     * when the user has no completed
     * books yet.
     */
    const habitBooks =
      completedBooks.length > 0
        ? completedBooks
        : user.books;

    const genreCounts =
      new Map<string, number>();

    const authorCounts =
      new Map<string, number>();

    for (
      const book of habitBooks
    ) {
      incrementMap(
        genreCounts,
        normalizeText(
          book.genre,
          "Uncategorized"
        )
      );

      incrementMap(
        authorCounts,
        normalizeText(
          book.author,
          "Unknown author"
        )
      );
    }

    const genres =
      createGenreInsights(
        genreCounts,
        habitBooks.length
      );

    const authors =
      createAuthorInsights(
        authorCounts
      );

    const topGenre =
      genres[0] ?? null;

    const topAuthor =
      authors[0] ?? null;

    const thirtyDaysAgo =
      new Date(
        Date.now() -
          THIRTY_DAYS_IN_MS
      );

    const recentlyUpdatedBooks =
      user.books.filter(
        (book) =>
          book.updatedAt >=
          thirtyDaysAgo
      ).length;

    const lastBookActivity =
      getLatestDate(
        user.books.map(
          (book) =>
            book.updatedAt
        )
      );

    const lastActivityAt =
      lastBookActivity &&
      lastBookActivity >
        user.updatedAt
        ? lastBookActivity
        : user.updatedAt;

    const momentumScore =
      calculateMomentumScore({
        completedBooks:
          completedCount,
        readingBooks:
          readingBooks.length,
        ratedBooks:
          ratedBooks.length,
        recentlyUpdatedBooks
      });

    const activityLevel =
      getActivityLevel(
        momentumScore,
        lastActivityAt,
        thirtyDaysAgo
      );

    const comparison = {
      totalBooks:
        createComparison(
          totalBooks,
          platformAverages.booksPerUser
        ),

      completedBooks:
        createComparison(
          completedCount,
          platformAverages
            .completedBooksPerUser
        ),

      completionRate:
        createComparison(
          completionRate,
          platformAverages
            .completionRate
        ),

      averageRating:
        createComparison(
          averageRating,
          platformAverages
            .averageRating
        ),

      averagePageCount:
        createComparison(
          averagePageCount,
          platformAverages
            .averagePageCount
        )
    };

    const summary =
      createUserReadingSummary({
        name: user.name,
        totalBooks,
        completedBooks:
          completedCount,
        completionRate,
        topGenre:
          topGenre?.genre ??
          null,
        topAuthor:
          topAuthor?.author ??
          null,
        averageRating,
        averagePageCount,
        bookLengthPreference,
        activityLevel,
        platformCompletionRate:
          platformAverages
            .completionRate
      });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },

      summary,

      statistics: {
        totalBooks,
        completedBooks:
          completedCount,
        readingBooks:
          readingBooks.length,
        wantToReadBooks:
          wantToReadBooks.length,
        abandonedBooks:
          abandonedBooks.length,
        completionRate,
        averageRating,
        averagePageCount,
        bookLengthPreference,
        momentumScore,
        activityLevel,
        lastActivityAt
      },

      topGenre,
      topAuthor,

      genres,
      authors,

      comparison,

      platformAverages,

      evidence: {
        totalBooks,
        completedBooks:
          completedCount,
        ratedBooks:
          ratedBooks.length,
        booksWithPageCount:
          booksWithPageCount.length
      }
    };
  };

  //  Helper functions

function normalizeText(
  value: string,
  fallback: string
) {
  const normalized =
    value.trim();

  return (
    normalized || fallback
  );
}

function incrementMap(
  map: Map<string, number>,
  key: string
) {
  map.set(
    key,
    (map.get(key) ?? 0) + 1
  );
}

function calculatePercentage(
  value: number,
  total: number
) {
  if (total === 0) {
    return 0;
  }

  return Math.round(
    (value / total) * 100
  );
}

function roundNumber(
  value: number
) {
  return Math.round(
    value * 10
  ) / 10;
}

function createGenreInsights(
  genreCounts:
    Map<string, number>,
  total: number
): GenreInsight[] {
  return Array.from(
    genreCounts.entries()
  )
    .map(
      ([genre, count]) => ({
        genre,
        count,
        percentage:
          calculatePercentage(
            count,
            total
          )
      })
    )
    .sort(
      (
        firstGenre,
        secondGenre
      ) =>
        secondGenre.count -
        firstGenre.count
    );
}

function createAuthorInsights(
  authorCounts:
    Map<string, number>
): AuthorInsight[] {
  return Array.from(
    authorCounts.entries()
  )
    .map(
      ([author, count]) => ({
        author,
        count
      })
    )
    .sort(
      (
        firstAuthor,
        secondAuthor
      ) =>
        secondAuthor.count -
        firstAuthor.count
    )
    .slice(0, 5);
}

function getLatestDate(
  dates: Date[]
) {
  if (dates.length === 0) {
    return null;
  }

  return dates.reduce(
    (latest, current) =>
      current > latest
        ? current
        : latest
  );
}

function calculateMomentumScore({
  completedBooks,
  readingBooks,
  ratedBooks,
  recentlyUpdatedBooks
}: {
  completedBooks: number;
  readingBooks: number;
  ratedBooks: number;
  recentlyUpdatedBooks: number;
}) {
  const rawScore =
    completedBooks * 10 +
    readingBooks * 5 +
    ratedBooks * 2 +
    recentlyUpdatedBooks * 3;

  return Math.min(
    rawScore,
    100
  );
}

function getActivityLevel(
  momentumScore: number,
  lastActivityAt: Date,
  thirtyDaysAgo: Date
): ActivityLevel {
  if (
    lastActivityAt <
    thirtyDaysAgo
  ) {
    return "INACTIVE";
  }

  if (
    momentumScore >= 75
  ) {
    return "HIGHLY_ACTIVE";
  }

  if (
    momentumScore >= 50
  ) {
    return "MODERATELY_ACTIVE";
  }

  if (
    momentumScore >= 20
  ) {
    return "LOW_ACTIVITY";
  }

  return "INACTIVE";
}

function getBookLengthPreference(
  averagePageCount:
    number | null
): BookLengthPreference {
  if (
    averagePageCount === null
  ) {
    return "UNKNOWN";
  }

  if (
    averagePageCount < 250
  ) {
    return "SHORT";
  }

  if (
    averagePageCount <= 400
  ) {
    return "MEDIUM";
  }

  return "LONG";
}

function calculatePlatformAverages(
  books: Array<{
    status: ReadingStatus;
    rating: unknown;
    pageCount: number | null;
  }>,
  totalUsers: number
): PlatformAverages {
  const completedBooks =
    books.filter(
      (book) =>
        book.status ===
        ReadingStatus.COMPLETED
    );

  const ratedBooks =
    books.filter(
      (book) =>
        book.rating !== null
    );

  const booksWithPageCount =
    books.filter(
      (
        book
      ): book is typeof book & {
        pageCount: number;
      } =>
        book.pageCount !== null
    );

  const booksPerUser =
    totalUsers === 0
      ? 0
      : roundNumber(
          books.length /
            totalUsers
        );

  const completedBooksPerUser =
    totalUsers === 0
      ? 0
      : roundNumber(
          completedBooks.length /
            totalUsers
        );

  const completionRate =
    calculatePercentage(
      completedBooks.length,
      books.length
    );

  const averageRating =
    ratedBooks.length === 0
      ? null
      : roundNumber(
          ratedBooks.reduce(
            (total, book) =>
              total +
              Number(
                book.rating
              ),
            0
          ) /
            ratedBooks.length
        );

  const averagePageCount =
    booksWithPageCount.length ===
    0
      ? null
      : Math.round(
          booksWithPageCount.reduce(
            (total, book) =>
              total +
              book.pageCount,
            0
          ) /
            booksWithPageCount.length
        );

  return {
    booksPerUser,
    completedBooksPerUser,
    completionRate,
    averageRating,
    averagePageCount
  };
}

function createComparison(
  userValue: number | null,
  platformValue: number | null
): UserComparisonValue {
  if (
    userValue === null ||
    platformValue === null
  ) {
    return {
      userValue,
      platformValue,
      difference: null
    };
  }

  return {
    userValue,
    platformValue,
    difference:
      roundNumber(
        userValue -
          platformValue
      )
  };
}

function createUserReadingSummary({
  name,
  totalBooks,
  completedBooks,
  completionRate,
  topGenre,
  topAuthor,
  averageRating,
  averagePageCount,
  bookLengthPreference,
  activityLevel,
  platformCompletionRate
}: {
  name: string;
  totalBooks: number;
  completedBooks: number;
  completionRate: number;
  topGenre: string | null;
  topAuthor: string | null;
  averageRating: number | null;
  averagePageCount: number | null;
  bookLengthPreference:
    BookLengthPreference;
  activityLevel:
    ActivityLevel;
  platformCompletionRate: number;
}) {
  if (totalBooks === 0) {
    return `${name} has not added any books yet, so there is not enough data to summarize their reading habits.`;
  }

  const sentences: string[] = [];

  if (topGenre) {
    sentences.push(
      `${name} mainly reads ${topGenre}.`
    );
  } else {
    sentences.push(
      `${name} has ${totalBooks} books in their library.`
    );
  }

  if (topAuthor) {
    sentences.push(
      `${topAuthor} is their most-read author.`
    );
  }

  if (
    completedBooks > 0
  ) {
    const comparisonText =
      completionRate >
      platformCompletionRate
        ? "above"
        : completionRate <
            platformCompletionRate
          ? "below"
          : "equal to";

    sentences.push(
      `They have completed ${completedBooks} books, giving them a ${completionRate}% completion rate, which is ${comparisonText} the platform average.`
    );
  } else {
    sentences.push(
      "They have not completed a book yet."
    );
  }

  if (
    averagePageCount !== null
  ) {
    const lengthText =
      bookLengthPreference ===
      "SHORT"
        ? "short"
        : bookLengthPreference ===
            "MEDIUM"
          ? "medium-length"
          : "long";

    sentences.push(
      `They tend to choose ${lengthText} books, averaging ${averagePageCount} pages.`
    );
  }

  if (
    averageRating !== null
  ) {
    sentences.push(
      `Their average rating is ${averageRating} out of 5.`
    );
  }

  const activityText =
    activityLevel ===
    "HIGHLY_ACTIVE"
      ? "They are currently highly active."
      : activityLevel ===
          "MODERATELY_ACTIVE"
        ? "They show moderate recent activity."
        : activityLevel ===
            "LOW_ACTIVITY"
          ? "Their recent library activity is low."
          : "They have been inactive recently.";

  sentences.push(
    activityText
  );

  return sentences.join(" ");
}