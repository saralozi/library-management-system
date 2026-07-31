import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest";

const mocks = vi.hoisted(() => ({
  bookFindMany: vi.fn()
}));

vi.mock(
  "../../config/prisma.js",
  () => ({
    prisma: {
      book: {
        findMany: mocks.bookFindMany
      }
    }
  })
);

import {
  getRecommendations
} from "../../services/recommendation.service.js";

describe("getRecommendations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(
    "returns no recommendations when the user has no books",
    async () => {
      mocks.bookFindMany
        .mockResolvedValueOnce([]);

      const result =
        await getRecommendations(10);

      expect(result).toEqual([]);

      expect(
        mocks.bookFindMany
      ).toHaveBeenCalledTimes(1);

      expect(
        mocks.bookFindMany
      ).toHaveBeenCalledWith({
        where: {
          userId: 10
        },
        select: {
          title: true,
          author: true,
          genre: true,
          status: true,
          rating: true
        }
      });
    }
  );

  it(
    "does not recommend books the user already owns",
    async () => {
      mocks.bookFindMany
        .mockResolvedValueOnce([
          {
            title: "The Hobbit",
            author:
              "J. R. R. Tolkien",
            genre: "Fantasy",
            status: "COMPLETED",
            rating: 5
          }
        ])
        .mockResolvedValueOnce([
          {
            title: "The Hobbit",
            author:
              "J. R. R. Tolkien",
            genre: "Fantasy",
            userId: 20
          },
          {
            title:
              "The Lord of the Rings",
            author:
              "J. R. R. Tolkien",
            genre: "Fantasy",
            userId: 20
          }
        ]);

      const result =
        await getRecommendations(10);

      expect(result).toHaveLength(1);

      expect(result[0].title).toBe(
        "The Lord of the Rings"
      );

      expect(
        result.some(
          (recommendation) =>
            recommendation.title ===
            "The Hobbit"
        )
      ).toBe(false);
    }
  );

  it(
    "recommends a book by an author the user enjoys",
    async () => {
      mocks.bookFindMany
        .mockResolvedValueOnce([
          {
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            rating: 5
          }
        ])
        .mockResolvedValueOnce([
          {
            title: "Animal Farm",
            author: "George Orwell",
            genre: "Dystopian",
            userId: 20
          }
        ]);

      const result =
        await getRecommendations(10);

      expect(result).toEqual([
        {
          title: "Animal Farm",
          author: "George Orwell",
          genre: "Dystopian",
          popularity: 1,
          reason:
            "Because you enjoy books by George Orwell",
          reasonType:
            "FAVORITE_AUTHOR"
        }
      ]);
    }
  );

  it(
    "uses a highly rated related book as the recommendation reason",
    async () => {
      mocks.bookFindMany
        .mockResolvedValueOnce([
          {
            title: "The Hobbit",
            author:
              "J. R. R. Tolkien",
            genre: "Fantasy",
            status: "COMPLETED",
            rating: 5
          }
        ])
        .mockResolvedValueOnce([
          {
            title:
              "The Name of the Wind",
            author:
              "Patrick Rothfuss",
            genre: "Fantasy",
            userId: 20
          }
        ]);

      const result =
        await getRecommendations(10);

      expect(result[0]).toEqual({
        title:
          "The Name of the Wind",
        author:
          "Patrick Rothfuss",
        genre: "Fantasy",
        popularity: 1,
        reason:
          "Because you rated The Hobbit highly",
        reasonType:
          "HIGH_RATED_BOOK"
      });
    }
  );

  it(
    "uses a completed related book when there is no high rating",
    async () => {
      mocks.bookFindMany
        .mockResolvedValueOnce([
          {
            title: "1984",
            author: "George Orwell",
            genre: "Dystopian",
            status: "COMPLETED",
            rating: 3
          }
        ])
        .mockResolvedValueOnce([
          {
            title:
              "Brave New World",
            author: "Aldous Huxley",
            genre: "Dystopian",
            userId: 20
          }
        ]);

      const result =
        await getRecommendations(10);

      expect(result[0]).toEqual({
        title:
          "Brave New World",
        author: "Aldous Huxley",
        genre: "Dystopian",
        popularity: 1,
        reason:
          "Because you read 1984",
        reasonType:
          "COMPLETED_BOOK"
      });
    }
  );

  it(
    "counts distinct owners when the same book appears in several libraries",
    async () => {
      mocks.bookFindMany
        .mockResolvedValueOnce([
          {
            title: "The Hobbit",
            author:
              "J. R. R. Tolkien",
            genre: "Fantasy",
            status: "COMPLETED",
            rating: 5
          }
        ])
        .mockResolvedValueOnce([
          {
            title:
              "The Name of the Wind",
            author:
              "Patrick Rothfuss",
            genre: "Fantasy",
            userId: 20
          },
          {
            title:
              "The Name of the Wind",
            author:
              "Patrick Rothfuss",
            genre: "Fantasy",
            userId: 21
          },
          {
            title:
              "The Name of the Wind",
            author:
              "Patrick Rothfuss",
            genre: "Fantasy",
            userId: 21
          }
        ]);

      const result =
        await getRecommendations(10);

      expect(result).toHaveLength(1);

      expect(
        result[0].popularity
      ).toBe(2);
    }
  );

  it(
    "normalizes title and author before checking owned books",
    async () => {
      mocks.bookFindMany
        .mockResolvedValueOnce([
          {
            title: "  The Hobbit ",
            author:
              "J. R. R. Tolkien",
            genre: "Fantasy",
            status: "COMPLETED",
            rating: 5
          }
        ])
        .mockResolvedValueOnce([
          {
            title: "the hobbit",
            author:
              "j. r. r. tolkien",
            genre: "Fantasy",
            userId: 20
          }
        ]);

      const result =
        await getRecommendations(10);

      expect(result).toEqual([]);
    }
  );

  it(
    "returns at most four recommendations",
    async () => {
      mocks.bookFindMany
        .mockResolvedValueOnce([
          {
            title: "The Hobbit",
            author:
              "J. R. R. Tolkien",
            genre: "Fantasy",
            status: "COMPLETED",
            rating: 5
          }
        ])
        .mockResolvedValueOnce(
          Array.from(
            {
              length: 7
            },
            (_, index) => ({
              title:
                `Fantasy Book ${index + 1}`,
              author:
                `Author ${index + 1}`,
              genre: "Fantasy",
              userId:
                index + 20
            })
          )
        );

      const result =
        await getRecommendations(10);

      expect(result).toHaveLength(4);
    }
  );
});