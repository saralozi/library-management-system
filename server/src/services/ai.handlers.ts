import { prisma } from "../config/prisma.js";
import type {Prisma} from "../generated/prisma/client.js";
import type {AIQueryParameters,AIQueryResult,AIUserContext,BookSortField,SortOrder} from "../ai/ai.types.js";

function getSafeLimit(
  requestedLimit: number | undefined,
  defaultLimit: number
): number {
  return Math.min(
    Math.max(
      requestedLimit ?? defaultLimit,
      1
    ),
    50
  );
}

function buildBookOwnershipWhere(
  user: AIUserContext
): Prisma.BookWhereInput {
  if (user.role === "USER") {
    return {
      userId: user.userId
    };
  }

  return {};
}

function buildBookWhereClause(
  user: AIUserContext,
  parameters: AIQueryParameters
): Prisma.BookWhereInput {
  const where =
    buildBookOwnershipWhere(user);

  if (parameters.status) {
    where.status =
      parameters.status;
  }

  if (parameters.title) {
    where.title = {
      contains:
        parameters.title,

      mode:
        "insensitive"
    };
  }

  if (parameters.genre) {
    where.genre = {
      equals:
        parameters.genre,

      mode:
        "insensitive"
    };
  }

  if (parameters.author) {
    where.author = {
      contains:
        parameters.author,

      mode:
        "insensitive"
    };
  }

  if (
    user.role === "ADMIN" &&
    parameters.ownerName
  ) {
    where.user = {
      name: {
        contains:
          parameters.ownerName,

        mode:
          "insensitive"
      }
    };
  }

  if (
    parameters.minimumPrice !== undefined ||
    parameters.maximumPrice !== undefined
  ) {
    where.price = {
      ...(parameters.minimumPrice !== undefined
        ? {
            gte:
              parameters.minimumPrice
          }
        : {}),

      ...(parameters.maximumPrice !== undefined
        ? {
            lte:
              parameters.maximumPrice
          }
        : {})
    };
  }

  if (
    parameters.minimumRating !== undefined ||
    parameters.maximumRating !== undefined
  ) {
    where.rating = {
      ...(parameters.minimumRating !== undefined
        ? {
            gte:
              parameters.minimumRating
          }
        : {}),

      ...(parameters.maximumRating !== undefined
        ? {
            lte:
              parameters.maximumRating
          }
        : {})
    };
  }

  if (
    parameters.minimumPageCount !== undefined ||
    parameters.maximumPageCount !== undefined
  ) {
    where.pageCount = {
      ...(parameters.minimumPageCount !== undefined
        ? {
            gte:
              parameters.minimumPageCount
          }
        : {}),

      ...(parameters.maximumPageCount !== undefined
        ? {
            lte:
              parameters.maximumPageCount
          }
        : {})
    };
  }

  return where;
}

function buildBookOrderBy(
  sortBy?: BookSortField,
  sortOrder?: SortOrder
): Prisma.BookOrderByWithRelationInput {
  const order =
    sortOrder ?? "asc";

  switch (sortBy) {
    case "title":
      return {
        title: order
      };

    case "author":
      return {
        author: order
      };

    case "price":
      return {
        price: order
      };

    case "rating":
      return {
        rating: order
      };

    case "pageCount":
      return {
        pageCount: order
      };

    case "createdAt":
      return {
        createdAt: order
      };

    default:
      return {
        createdAt: "desc"
      };
  }
}

function createBookDescription(
  parameters: AIQueryParameters
): string {
  const descriptions: string[] = [];

  if (
    parameters.status ===
    "COMPLETED"
  ) {
    descriptions.push(
      "completed"
    );
  }

  if (
    parameters.status ===
    "READING"
  ) {
    descriptions.push(
      "currently-reading"
    );
  }

  if (
    parameters.status ===
    "WANT_TO_READ"
  ) {
    descriptions.push(
      "want-to-read"
    );
  }

  if (parameters.genre) {
    descriptions.push(
      parameters.genre
    );
  }

  if (parameters.author) {
    descriptions.push(
      `written by ${parameters.author}`
    );
  }

  if (parameters.title) {
    descriptions.push(
      `with "${parameters.title}" in the title`
    );
  }

  return descriptions.length > 0
    ? `${descriptions.join(" ")} books`
    : "books";
}

function createListAnswer(
  resultCount: number,
  parameters: AIQueryParameters
): string {
  if (resultCount === 0) {
    return (
      "I could not find any books " +
      "matching your request."
    );
  }

  const bookDescription =
    createBookDescription(
      parameters
    );

  return (
    `I found ${resultCount} matching ` +
    `${bookDescription}.`
  );
}

function createCountAnswer(
  user: AIUserContext,
  count: number,
  parameters: AIQueryParameters
): string {
  const bookDescription =
    createBookDescription(
      parameters
    );

  if (user.role === "ADMIN") {
    return (
      `There are ${count} matching ` +
      `${bookDescription} in the ` +
      "library system."
    );
  }

  return (
    `You have ${count} matching ` +
    `${bookDescription} in your library.`
  );
}

export async function handleListBooks(
  user: AIUserContext,
  parameters: AIQueryParameters
): Promise<AIQueryResult> {
  const where =
    buildBookWhereClause(
      user,
      parameters
    );

  const orderBy =
    buildBookOrderBy(
      parameters.sortBy,
      parameters.sortOrder
    );

  const limit =
    getSafeLimit(
      parameters.limit,
      20
    );

  const databaseBooks =
    await prisma.book.findMany({
      where,
      orderBy,
      take: limit,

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

  const books =
    databaseBooks.map(
      (book) => ({
        ...book,

        price:
          book.price === null
            ? null
            : Number(
                book.price
              ),

        rating:
          book.rating === null
            ? null
            : Number(
                book.rating
              )
      })
    );

  return {
    intent:
      "LIST_BOOKS",

    answer:
      createListAnswer(
        books.length,
        parameters
      ),

    books
  };
}
export async function handleCountBooks(
  user: AIUserContext,
  parameters: AIQueryParameters
): Promise<AIQueryResult> {
  const where =
    buildBookWhereClause(
      user,
      parameters
    );

  const count =
    await prisma.book.count({
      where
    });

  return {
    intent:
      "COUNT_BOOKS",

    answer:
      createCountAnswer(
        user,
        count,
        parameters
      ),

    count
  };
}

export async function handleListUsers(
  user: AIUserContext,
  parameters: AIQueryParameters
): Promise<AIQueryResult> {
  if (user.role !== "ADMIN") {
    return {
      intent:
        "LIST_USERS",

      answer:
        "This question is available " +
        "only to administrators.",

      users: []
    };
  }

  const limit =
    getSafeLimit(
      parameters.limit,
      20
    );

  const databaseUsers =
    await prisma.user.findMany({
      take: limit,

      orderBy: {
        createdAt:
          "desc"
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

  const users =
    databaseUsers.map(
      (libraryUser) => ({
        id:
          libraryUser.id,

        name:
          libraryUser.name,

        email:
          libraryUser.email,

        role:
          libraryUser.role,

        createdAt:
          libraryUser.createdAt
            .toISOString(),

        bookCount:
          libraryUser
            ._count
            .books
      })
    );

  return {
    intent:
      "LIST_USERS",

    answer:
      users.length === 0
        ? (
            "There are no registered users " +
            "in the library system."
          )
        : (
            `I found ${users.length} registered ` +
            `${
              users.length === 1
                ? "user"
                : "users"
            }.`
          ),

    users
  };
}

export async function handleCountUsers(
  user: AIUserContext
): Promise<AIQueryResult> {
  if (user.role !== "ADMIN") {
    return {
      intent:
        "COUNT_USERS",

      answer:
        "This question is available " +
        "only to administrators."
    };
  }

  const count =
    await prisma.user.count();

  return {
    intent:
      "COUNT_USERS",

    answer:
      `There ${
        count === 1
          ? "is"
          : "are"
      } ${count} registered ${
        count === 1
          ? "user"
          : "users"
      } in the library system.`,

    count
  };
}

export async function handleBookSummary(
  user: AIUserContext
): Promise<AIQueryResult> {
  const where =
    buildBookOwnershipWhere(
      user
    );

  const [
    total,
    reading,
    completed,
    wantToRead
  ] = await prisma.$transaction([
    prisma.book.count({
      where
    }),

    prisma.book.count({
      where: {
        ...where,
        status:
          "READING"
      }
    }),

    prisma.book.count({
      where: {
        ...where,
        status:
          "COMPLETED"
      }
    }),

    prisma.book.count({
      where: {
        ...where,
        status:
          "WANT_TO_READ"
      }
    })
  ]);

  const answer =
    user.role === "ADMIN"
      ? (
          `The library system contains ${total} books: ` +
          `${reading} currently being read, ` +
          `${completed} completed, and ` +
          `${wantToRead} marked as want to read.`
        )
      : (
          `Your library contains ${total} books: ` +
          `${reading} currently reading, ` +
          `${completed} completed, and ` +
          `${wantToRead} marked as want to read.`
        );

  return {
    intent:
      "BOOK_SUMMARY",

    answer,

    data: {
      total,
      reading,
      completed,
      wantToRead
    }
  };
}

export async function handleGenreStatistics(
  user: AIUserContext
): Promise<AIQueryResult> {
  const where =
    buildBookOwnershipWhere(
      user
    );

  const books =
    await prisma.book.findMany({
      where,

      select: {
        genre: true
      }
    });

  const genreCounts =
    new Map<
      string,
      {
        displayName: string;
        count: number;
      }
    >();

  for (const book of books) {
    const trimmedGenre =
      book.genre?.trim();

    if (!trimmedGenre) {
      continue;
    }

    const normalizedGenre =
      trimmedGenre.toLowerCase();

    const existingGenre =
      genreCounts.get(
        normalizedGenre
      );

    if (existingGenre) {
      existingGenre.count += 1;
    } else {
      genreCounts.set(
        normalizedGenre,
        {
          displayName:
            trimmedGenre,

          count: 1
        }
      );
    }
  }

  const genres =
    Array.from(
      genreCounts.values()
    ).sort(
      (
        firstGenre,
        secondGenre
      ) =>
        secondGenre.count -
        firstGenre.count
    );

  const mostCommonGenre =
    genres[0] ?? null;

  if (!mostCommonGenre) {
    return {
      intent:
        "GENRE_STATISTICS",

      answer:
        user.role === "ADMIN"
          ? (
              "There is not enough genre " +
              "information in the library system yet."
            )
          : (
              "There is not enough genre " +
              "information in your library yet."
            ),

      data: {
        genres: [],
        mostCommonGenre:
          null
      }
    };
  }

  const answer =
    user.role === "ADMIN"
      ? (
          `${mostCommonGenre.displayName} is the most common genre ` +
          `in the library system with ${mostCommonGenre.count} books.`
        )
      : (
          `${mostCommonGenre.displayName} is your most common genre ` +
          `with ${mostCommonGenre.count} books.`
        );

  return {
    intent:
      "GENRE_STATISTICS",

    answer,

    data: {
      genres,
      mostCommonGenre
    }
  };
}

export async function handlePopularBooks(
  user: AIUserContext,
  parameters: AIQueryParameters
): Promise<AIQueryResult> {
  if (user.role !== "ADMIN") {
    return {
      intent:
        "POPULAR_BOOKS",

      answer:
        "This question is available " +
        "only to administrators.",

      data: {
        books: []
      }
    };
  }

  const databaseBooks =
    await prisma.book.findMany({
      select: {
        title: true,
        author: true,
        userId: true
      }
    });

  const groupedBooks =
    new Map<
      string,
      {
        title: string;
        author: string;
        ownerIds: Set<number>;
      }
    >();

  for (
    const book of databaseBooks
  ) {
    const normalizedTitle =
      book.title
        .trim()
        .toLowerCase()
        .replace(
          /\s+/g,
          " "
        );

    const existingBook =
      groupedBooks.get(
        normalizedTitle
      );

    if (existingBook) {
      existingBook
        .ownerIds
        .add(
          book.userId
        );
    } else {
      groupedBooks.set(
        normalizedTitle,
        {
          title:
            book.title.trim(),

          author:
            book.author.trim(),

          ownerIds:
            new Set([
              book.userId
            ])
        }
      );
    }
  }

  const limit =
    getSafeLimit(
      parameters.limit,
      5
    );

  const popularBooks =
    Array.from(
      groupedBooks.values()
    )
      .map(
        (book) => ({
          title:
            book.title,

          author:
            book.author,

          ownerCount:
            book.ownerIds.size
        })
      )
      .sort(
        (
          firstBook,
          secondBook
        ) =>
          secondBook.ownerCount -
            firstBook.ownerCount ||
          firstBook.title
            .localeCompare(
              secondBook.title
            )
      )
      .slice(
        0,
        limit
      );

  const mostPopularBook =
    popularBooks[0] ?? null;

  if (!mostPopularBook) {
    return {
      intent:
        "POPULAR_BOOKS",

      answer:
        "There are no books in the " +
        "library system yet.",

      data: {
        books: [],
        mostPopularBook:
          null
      }
    };
  }

  return {
    intent:
      "POPULAR_BOOKS",

    answer:
      `${mostPopularBook.title} is the most popular book, ` +
      `owned by ${mostPopularBook.ownerCount} ` +
      `${
        mostPopularBook.ownerCount === 1
          ? "user"
          : "users"
      }.`,

    data: {
      books:
        popularBooks,

      mostPopularBook
    }
  };
}

export async function handleOwnerStatistics(
  user: AIUserContext,
  parameters: AIQueryParameters
): Promise<AIQueryResult> {
  if (user.role !== "ADMIN") {
    return {
      intent:
        "OWNER_STATISTICS",

      answer:
        "This question is available " +
        "only to administrators.",

      data: {
        users: []
      }
    };
  }

  const limit =
    getSafeLimit(
      parameters.limit,
      5
    );

  const databaseUsers =
    await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,

        books: {
          select: {
            status: true
          }
        }
      }
    });

  const owners =
    databaseUsers
      .map(
        (libraryUser) => {
          const matchingBookCount =
            parameters.status
              ? libraryUser.books
                  .filter(
                    (book) =>
                      book.status ===
                      parameters.status
                  )
                  .length
              : libraryUser.books
                  .length;

          return {
            id:
              libraryUser.id,

            name:
              libraryUser.name,

            email:
              libraryUser.email,

            bookCount:
              matchingBookCount
          };
        }
      )
      .filter(
        (libraryUser) =>
          libraryUser.bookCount > 0
      )
      .sort(
        (
          firstUser,
          secondUser
        ) =>
          secondUser.bookCount -
            firstUser.bookCount ||
          firstUser.name
            .localeCompare(
              secondUser.name
            )
      )
      .slice(
        0,
        limit
      );

  const topOwner =
    owners[0] ?? null;

  if (!topOwner) {
    const noResultsAnswer =
      parameters.status ===
      "COMPLETED"
        ? (
            "No users have completed " +
            "any books yet."
          )
        : parameters.status ===
          "READING"
          ? (
              "No users are currently " +
              "reading any books."
            )
          : parameters.status ===
            "WANT_TO_READ"
            ? (
                "No users have books marked " +
                "as want to read."
              )
            : (
                "No users with books were found."
              );

    return {
      intent:
        "OWNER_STATISTICS",

      answer:
        noResultsAnswer,

      data: {
        users: [],
        topOwner:
          null
      }
    };
  }

  let answer: string;

  if (
    parameters.status ===
    "COMPLETED"
  ) {
    answer =
      `${topOwner.name} has completed the most books ` +
      `with ${topOwner.bookCount} ` +
      `${
        topOwner.bookCount === 1
          ? "completed book"
          : "completed books"
      }.`;
  } else if (
    parameters.status ===
    "READING"
  ) {
    answer =
      `${topOwner.name} is currently reading the most books ` +
      `with ${topOwner.bookCount} ` +
      `${
        topOwner.bookCount === 1
          ? "book"
          : "books"
      }.`;
  } else if (
    parameters.status ===
    "WANT_TO_READ"
  ) {
    answer =
      `${topOwner.name} has the most books marked as want to read ` +
      `with ${topOwner.bookCount} ` +
      `${
        topOwner.bookCount === 1
          ? "book"
          : "books"
      }.`;
  } else {
    answer =
      `${topOwner.name} owns the most books ` +
      `with ${topOwner.bookCount} ` +
      `${
        topOwner.bookCount === 1
          ? "book"
          : "books"
      }.`;
  }

  return {
    intent:
      "OWNER_STATISTICS",

    answer,

    data: {
      users:
        owners,

      topOwner
    }
  };
}

export async function handleCompareUserLibraries(
  user: AIUserContext,
  parameters: AIQueryParameters
): Promise<AIQueryResult> {
  if (user.role !== "ADMIN") {
    return {
      intent: "COMPARE_USER_LIBRARIES",
      answer:
        "This question is available only to administrators.",
      commonBooks: []
    };
  }

  if (!parameters.firstOwnerName) {
    return {
      intent: "COMPARE_USER_LIBRARIES",
      answer:
        "Please provide the name of the first user.",
      commonBooks: []
    };
  }

  const firstOwner =
    await prisma.user.findFirst({
      where: {
        name: {
          contains:
            parameters.firstOwnerName,

          mode:
            "insensitive"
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

  if (!firstOwner) {
    return {
      intent: "COMPARE_USER_LIBRARIES",
      answer:
        `I could not find a user named ${parameters.firstOwnerName}.`,
      commonBooks: []
    };
  }

  const otherOwners =
    await prisma.user.findMany({
      where: {
        id: {
          not:
            firstOwner.id
        },

        ...(parameters.secondOwnerName
          ? {
              name: {
                contains:
                  parameters.secondOwnerName,

                mode:
                  "insensitive"
              }
            }
          : {})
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

  if (
    parameters.secondOwnerName &&
    otherOwners.length === 0
  ) {
    return {
      intent: "COMPARE_USER_LIBRARIES",
      answer:
        `I could not find a user named ${parameters.secondOwnerName}.`,
      commonBooks: []
    };
  }

  const normalizeTitle = (
    title: string
  ): string => {
    return title
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  };

  const firstOwnerBooks =
    new Map<
      string,
      {
        title: string;
        author: string;
      }
    >();

  for (const book of firstOwner.books) {
    firstOwnerBooks.set(
      normalizeTitle(book.title),
      {
        title:
          book.title,

        author:
          book.author
      }
    );
  }

  const commonBookMap =
    new Map<
      string,
      {
        title: string;
        author: string;
        ownerNames: Set<string>;
      }
    >();

  for (const otherOwner of otherOwners) {
    for (const book of otherOwner.books) {
      const normalizedTitle =
        normalizeTitle(
          book.title
        );

      const matchingFirstBook =
        firstOwnerBooks.get(
          normalizedTitle
        );

      if (!matchingFirstBook) {
        continue;
      }

      const existingCommonBook =
        commonBookMap.get(
          normalizedTitle
        );

      if (existingCommonBook) {
        existingCommonBook
          .ownerNames
          .add(
            otherOwner.name
          );

        continue;
      }

      commonBookMap.set(
        normalizedTitle,
        {
          title:
            matchingFirstBook.title,

          author:
            matchingFirstBook.author,

          ownerNames:
            new Set([
              firstOwner.name,
              otherOwner.name
            ])
        }
      );
    }
  }

  const limit =
    getSafeLimit(
      parameters.limit,
      20
    );

  const commonBooks =
    Array.from(
      commonBookMap.values()
    )
      .map((book) => ({
        title:
          book.title,

        author:
          book.author,

        ownerNames:
          Array.from(
            book.ownerNames
          )
      }))
      .sort(
        (
          firstBook,
          secondBook
        ) =>
          firstBook.title.localeCompare(
            secondBook.title
          )
      )
      .slice(
        0,
        limit
      );

  const comparisonTarget =
    parameters.secondOwnerName
      ? `${firstOwner.name} and ${otherOwners[0].name}`
      : `${firstOwner.name} and other users`;

  return {
    intent:
      "COMPARE_USER_LIBRARIES",

    answer:
      commonBooks.length === 0
        ? `${comparisonTarget} have no books in common.`
        : `${comparisonTarget} have ${commonBooks.length} ${
            commonBooks.length === 1
              ? "book"
              : "books"
          } in common.`,

    commonBooks
  };
}