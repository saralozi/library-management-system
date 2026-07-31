import { prisma } from "../config/prisma.js";

export type RecommendationReason =
  | "HIGH_RATED_BOOK"
  | "FAVORITE_AUTHOR"
  | "COMPLETED_BOOK"
  | "PREFERRED_GENRE"
  | "POPULAR";

export type BookRecommendation = {
  title: string;
  author: string;
  genre: string | null;
  popularity: number;
  reason: string;
  reasonType: RecommendationReason;
};

type CandidateBook = {
  title: string;
  author: string;
  genre: string | null;
  ownerIds: Set<number>;
};

function normalizeText(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function getBookKey(
  title: string,
  author: string
) {
  return `${normalizeText(title)}|${normalizeText(author)}`;
}

export async function getRecommendations(
  userId: number
): Promise<BookRecommendation[]> {
  const userBooks =
    await prisma.book.findMany({
      where: {
        userId
      },
      select: {
        title: true,
        author: true,
        genre: true,
        status: true,
        rating: true
      }
    });

  if (userBooks.length === 0) {
    return [];
  }

  const otherUsersBooks =
    await prisma.book.findMany({
      where: {
        userId: {
          not: userId
        }
      },
      select: {
        title: true,
        author: true,
        genre: true,
        userId: true
      }
    });

  const ownedBookKeys = new Set(
    userBooks.map((book) =>
      getBookKey(
        book.title,
        book.author
      )
    )
  );

  const highlyRatedBooks =
    userBooks.filter(
      (book) =>
        book.rating !== null &&
        Number(book.rating) >= 4
    );

  const completedBooks =
    userBooks.filter(
      (book) =>
        book.status === "COMPLETED"
    );

  const genreCounts = new Map<
    string,
    number
  >();

  for (const book of userBooks) {
    if (!book.genre) {
      continue;
    }

    if (
      book.status !== "COMPLETED" &&
      (
        book.rating === null ||
        Number(book.rating) < 4
      )
    ) {
      continue;
    }

    const normalizedGenre =
      normalizeText(book.genre);

    genreCounts.set(
      normalizedGenre,
      (
        genreCounts.get(
          normalizedGenre
        ) ?? 0
      ) + 1
    );
  }

  const candidates = new Map<
    string,
    CandidateBook
  >();

  for (const book of otherUsersBooks) {
    const key = getBookKey(
      book.title,
      book.author
    );

    if (ownedBookKeys.has(key)) {
      continue;
    }

    const existing =
      candidates.get(key);

    if (existing) {
      existing.ownerIds.add(
        book.userId
      );

      continue;
    }

    candidates.set(key, {
      title: book.title,
      author: book.author,
      genre: book.genre,
      ownerIds: new Set([
        book.userId
      ])
    });
  }

  const recommendations = Array.from(
    candidates.values()
  ).map((candidate) => {
    let score =
      candidate.ownerIds.size;

    let reasonType:
      RecommendationReason =
        "POPULAR";

    let reason =
      "Popular among other readers";

    const matchingAuthorBook =
      highlyRatedBooks.find(
        (book) =>
          normalizeText(
            book.author
          ) ===
          normalizeText(
            candidate.author
          )
      );

    if (matchingAuthorBook) {
      score += 50;

      reasonType =
        "FAVORITE_AUTHOR";

      reason =
        `Because you enjoy books by ${candidate.author}`;
    } else {

      const matchingRatedBook =
        highlyRatedBooks.find(
          (book) =>
            book.genre &&
            candidate.genre &&
            normalizeText(
              book.genre
            ) ===
            normalizeText(
              candidate.genre
            )
        );

      if (matchingRatedBook) {
        score += 40;

        reasonType =
          "HIGH_RATED_BOOK";

        reason =
          `Because you rated ${matchingRatedBook.title} highly`;
      } else {

        const matchingCompletedBook =
          completedBooks.find(
            (book) =>
              book.genre &&
              candidate.genre &&
              normalizeText(
                book.genre
              ) ===
              normalizeText(
                candidate.genre
              )
          );

        if (matchingCompletedBook) {
          score += 30;

          reasonType =
            "COMPLETED_BOOK";

          reason =
            `Because you read ${matchingCompletedBook.title}`;
        } else if (candidate.genre) {

          const normalizedGenre =
            normalizeText(
              candidate.genre
            );

          const genreCount =
            genreCounts.get(
              normalizedGenre
            ) ?? 0;

          if (genreCount > 0) {
            score +=
              genreCount * 10;

            reasonType =
              "PREFERRED_GENRE";

            reason =
              `Because you enjoy ${candidate.genre}`;
          }
        }
      }
    }

    return {
      title: candidate.title,
      author: candidate.author,
      genre: candidate.genre,
      popularity:
        candidate.ownerIds.size,
      reason,
      reasonType,
      score
    };
  });

  return recommendations
    .sort(
      (first, second) =>
        second.score -
        first.score
    )
    .slice(0, 4)
    .map(
      ({
        score: _score,
        ...recommendation
      }) => recommendation
    );
}